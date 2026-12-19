const { test } = require('node:test');
const assert = require('node:assert/strict');
const D = require('../src/profile.js');
const B = require('../src/budget.js');
const divers = D.examplePair();
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' vs ' + b);
test('JB-107 donor inherits only post-event demand and a delay, preserving unmet gas', () => {
  const s = D.compile({
    knots: [
      [0, 0],
      [1, 10],
      [9, 10],
      [10, 0],
    ],
    unit: 'm',
    stationBar: 0.85,
    oxygen: 21,
    divers,
  });
  const event = { markerBar: 50, when: 1, person: 0, donor: 1, factor: 2, delay: 3 };
  const r = B.review(s, divers, event);
  const down = (18 * (0.85 + 0.0980665 * 5)) / 1.01325;
  const level = (18 * (0.85 + 0.980665)) / 1.01325;
  near(r.at(2)[1].usedL, down + 3 * level);
  near(r.rows[1].usedL, down + 3 * (11 * level + down));
  near(r.rows[0].usedL, down);
  assert.equal(r.rows[0].remainingBar, null);
  const own = B.review(s, divers, {
    ...event,
    donor: null,
    delay: 0,
    factor: 1,
    markerBar: s.at(5).divers[0].remainingBar,
  });
  near(own.rows[0].crossing, 5);
  assert.equal(own.first, own.rows[1].crossing);
  near(own.rows[1].remainingBar, s.at(10).divers[1].remainingBar);
  const empty = B.review(s, divers, { ...event, factor: 5, delay: 30, markerBar: 0 }).rows[1];
  assert.ok(empty.shortfallL > 0);
  near(empty.shortfallL, -empty.marginL);
  for (const bad of [{ donor: 0 }, { factor: NaN }, { markerBar: -1 }, { delay: 31 }, { when: 10 }])
    assert.throws(() => B.review(s, divers, { ...event, ...bad }));
});
const I = require('../src/itinerary.js'),
  site = require('../src/site.js');
test('JB-108 a custom swim uses one clock, with a stationary stop and reversible position', () => {
  const swim = I.compile(I.sample, 21, 0.85, divers, site, D);
  assert.equal(swim.end, 30);
  near(swim.at(10).metres, 13.716);
  assert.equal(swim.at(25).x, swim.at(27).x);
  assert.notEqual(swim.at(15).x, swim.at(25).x);
  near(swim.at(30).metres, 0);
  const changed = I.compile([30, ...I.sample.slice(1)], 21, 0.85, divers, site, D);
  near(swim.at(10).x, changed.at(11).x);
  assert.ok(swim.at(10).divers[0].usedL < changed.at(11).divers[0].usedL);
  for (const value of [[], [0, ...I.sample.slice(1)], I.sample.with(9, 16e6), I.sample.with(7, NaN)])
    assert.throws(() => I.describe(value));
});
const { inspect } = require('../src/limits.js');
test('JB-109 direct ascent can miss an actual surface breach, including on a prior dive', () => {
  const args = { station: 0.8, oxygen: 21, high: 85, buffer: 3, depthM: 24, ata: 1.4, gap: null };
  const fast = [
    [0, 0],
    [2, 24],
    [20, 24],
    [21, 0],
  ];
  const study = inspect(fast, args);
  const [, , arrival] = study.current.legs;
  assert.equal(study.current.legs[1].minutes, 1);
  assert.equal(arrival.status, 'surface');
  near(arrival.marginBar, -0.02053);
  assert.equal(study.current.breach, true);
  assert.equal(study.current.overDepth, false);
  assert.equal(inspect(fast, { ...args, gap: 60 }).previous.breach, true);
  assert.throws(() => inspect(fast, { ...args, gap: 0 }));
  const short = [
    [0, 0],
    [2, 20],
    [4, 0],
  ];
  const read = (o) => inspect(short, { ...args, station: 0.85, ...o }).current;
  assert.equal(read({}).legs[0].minutes, 31);
  assert.equal(read({ high: 75 }).legs[0].minutes, 23);
  assert.equal(read({ oxygen: 32 }).legs[0].minutes, 53);
  assert.equal(read({ station: 1.01325 }).legs[0].minutes, 36);
  assert.ok(read({ gap: 1 }).legs[0].minutes < 31);
  near(read({ ata: ((0.85 + 0.980665) * 0.21) / 1.01325 }).above, 2);
});
test('JB-109 a failing direct ascent between checkpoints is visible even when the actual leg passes', () => {
  const s = inspect(
    [
      [0, 0],
      [1, 8],
      [2, 18],
      [42, 18],
      [48, 8],
      [51, 5],
      [54, 5],
      [55, 0],
    ],
    { station: 0.85, oxygen: 21, high: 85, buffer: 0, depthM: 40, ata: 1.4, gap: null },
  ).current;
  assert.ok(!s.breach && s.legs.every((l) => l.status !== 'outside'));
  assert.ok(s.firstOutside > 42 && s.firstOutside < 48);
});
const O = require('../src/outing.js'),
  session = require('../src/session.js');
test('JB-110 only the validated schedule enters v3 and outstanding copies retain their original owner', async () => {
  const swim = [...I.sample];
  const e = {
    goal: 'Truck & trailer',
    system: 'US',
    date: '2027-07-07',
    host: 'Sky',
    message: '',
    meet: 'Cove',
    profile: { depth: ['45', 'ft'], duration: ['30', 'min'], oxygen: ['21', '%'] },
    swim,
  };
  for (const system of ['US', 'SI']) {
    const target = O.unit('depth', system);
    const precision = swim.with(8, 15246000);
    assert.ok(O.timeline(precision, system)[2].endsWith(O.display(['15.246', 'm'], target) + ' ' + target));
  }
  const leader = { first: 'D', last: 'B', email: 'd@example.invalid', id: '00' };
  for (const time of [undefined, '09:00'])
    for (const buddy of [undefined, leader]) {
      const input = { ...e, time, leader: buddy };
      const h = O.encode({ ...input, team: 'PRIVATE' });
      assert.match(h, /^#invite=3\./);
      assert.deepEqual(O.decode(h), O.edition(input));
      assert.equal(O.encode(O.decode(h)), h);
      assert.ok(!JSON.stringify(O.decode(h)).includes('PRIVATE'));
      const old = O.encode({ ...input, swim: undefined });
      assert.ok(old.startsWith(time ? '#invite=2.' : '#invite=1.'));
      assert.throws(() => O.decode(h.replace('=3', '=2')));
    }
  for (const patch of [
    { goal: 'Wildlife' },
    { swim: [...swim, 'PRIVATE'] },
    { swim: swim.with(0, 5) },
    { profile: { ...e.profile, depth: ['46', 'ft'] } },
  ])
    assert.throws(() => O.encode({ ...e, ...patch }));
  for (const fail of [false, true]) {
    const s = session();
    s.activate(e, 'A');
    const a = s.active;
    assert.ok(Object.isFrozen(a.edition.swim));
    let finish;
    const pending = s.copy(
      a,
      () =>
        new Promise((yes, no) => {
          finish = fail ? no : yes;
        }),
    );
    s.activate({ ...e, host: 'Other' }, 'B');
    assert.equal(await s.copy(s.active, () => assert.fail()), 'blocked');
    finish();
    assert.equal(await pending, fail ? 'manual' : 'copied');
    assert.equal(s.active.edition.host, 'Other');
  }
});

// JB-113. Synthetic geometry, deliberately unrelated to the Juniper lakebed.
test('JB-113 a second route changes positions and labels without changing the clock, gas or earlier links', () => {
  const hash =
    '#invite=3.WyIyMDI3LTA3LTA3IiwiRXhhbXBsZSBjb3ZlIiwiIiwiIiwiVHJ1Y2sgJiB0cmFpbGVyIiwiVVMiLHsiZGVwdGgiOlsiMTUuMjQiLCJtIl0sImR1cmF0aW9uIjpbIjMyLjUiLCJtaW4iXSwib3h5Z2VuIjpbIjMyIiwiJSJdfSxudWxsLCIwOTowMCIsWzIwLDgwLDc1LDgwLDIwLDMwLDIwLDkxNDQwMDAsMTUyNDAwMDAsNDU3MjAwMF1d.eo74jn';
  const e = O.decode(hash),
    values = e.swim;
  const route = {
    names: ['Steps', 'Line', 'Arch', 'Turn', 'Rise', 'Hold', 'Up', 'Dock'],
    marks: [0.1, 0.25, 0.52, 0.7],
  };
  const other = {
    level: { reference: 62 },
    stopAt: (pool) => (pool === 62 ? 0.78 : NaN),
    position: (t, pool) => [pool - 100 * t, 500, t * 10],
  };
  const home = I.compile(values, 32, 0.85, divers, site, D);
  const compile = (r, s = other) => I.compile(values, 32, 0.85, divers, s, D, r);
  const visitor = compile(route);
  assert.deepEqual(I.timeline(values, 'SI', route), [
    '0:00 · Steps',
    '2:00 · Line · 9.144 m',
    '10:00 · Arch · 15.24 m',
    '17:30 · Turn · 15.24 m',
    '25:30 · Rise · 9.144 m',
    '27:30 · Hold · 4.572 m for 3 min',
    '30:30 · Up · 4.572 m',
    '32:30 · Dock',
  ]);
  assert.equal(visitor.stages[2].name, 'Arch');
  near(visitor.at(10).x, 37);
  near(visitor.at(10).z, 2.5);
  near(home.at(10).x, -2.5);
  near(home.at(10).z, 57);
  for (const t of [27.5, 28.75, 30.5]) near(visitor.at(t).x, -16);
  for (const t of [0, 2, 10, 16.4, 27.5, 30, 32.5]) {
    const { x, z, ...a } = visitor.at(t),
      { x: u, z: v, ...b } = home.at(t);
    assert.deepEqual(a, b);
  }
  near(visitor.at(32.5).divers[0].usedL, 1101.393390022206);
  for (const invalid of [
    null,
    {},
    { ...route, names: [] },
    { ...route, marks: [0.2, 0.1, 0.3, 0.4] },
    { ...route, marks: [0.1, 0.2, 0.3, 0.78] },
  ])
    assert.throws(() => compile(invalid));
  assert.throws(() => compile(route, { ...other, position: () => [1, 2, NaN] }));
  assert.equal(O.encode({ ...e, route }), hash);
  assert.equal(O.timeline(values, 'US')[2], '10:00 · Circle the truck · 50 ft');
  assert.equal(O.timeline(values, 'US').at(-1), '32:30 · Surface');
  assert.equal(I.describe([100, 200, 300, 300, 100, 100, 100, 12000000, 40000000, 5000000]).minutes, 120);
  assert.throws(() => I.describe([101, 200, 300, 300, 100, 100, 100, 12000000, 40000000, 5000000]));
  assert.throws(() => I.describe(values.with(9, values[7])));
});
test('JB-107 reserve check distinguishes a trace remaining, exact depletion and a deficit', () => {
  // Independently integrated volume for this profile is 292.608 metre-minutes.
  const spent = (18 * (0.85 * 30 + 0.0980665 * 292.608)) / 12;
  for (const startBar of [81.31, spent, 81.28]) {
    const team = [{ tank: { waterL: 12 }, rate: { litresMin: 18 }, startBar }];
    const swim = I.compile(I.sample, 21, 0.85, team, site, D);
    const r = B.review(swim, team, { markerBar: 0, when: 0, person: 0, donor: null, factor: 1, delay: 0 })
      .rows[0];
    near(r.remainingBar, Math.max(0, startBar - spent));
    assert.equal(r.crossing === null, startBar > spent);
    assert.equal(r.shortfallL > 0, startBar < spent);
  }
});
const Q = require('../src/estimates.js'),
  G = require('../src/gas.js'),
  T = require('../src/team.js');
test('JB-114 same interval gives the same volume in replay at altitude and sea level', () => {
  const water = { waterL: 12 };
  const sample = { startBar: 200, endBar: 160, stationBar: 0.85, minutes: 10, depthM: 10, tank: water };
  const first = Q.sac(sample);
  near(first.barMin, 2.2139496);
  near(first.psiMin, 32.11062379);
  near(first.litresMin, 26.21998017);
  const al = T.ratedTank('AL80');
  assert.deepEqual(al, { ratedFt3: 77.4, ratedPsi: 3000 });
  for (const stationBar of [0.85, 1.01325])
    for (const tank of [water, al, T.ratedTank('HP100'), T.ratedTank('LP85')]) {
      const r = Q.sac({ ...sample, stationBar, tank });
      near(r.barMin, (4 * 1.01325) / (stationBar + 0.980665));
      near(D.breathing({ barMin: r.barMin, referenceBar: r.referenceBar, source: tank }), r.litresMin);
      near(G.volume(10, 10, 10, stationBar, r.litresMin), 40 * D.capacity(tank));
    }
  const r = Q.sac({
    ...sample,
    tank: al,
    depthM: 0,
    startBar: 3000 * D.psiBar,
    endBar: 1500 * D.psiBar,
    minutes: 30,
    stationBar: G.atm,
  });
  assert.equal(r.aboveRating, false);
  assert.equal(Q.sac({ ...sample, startBar: 3442 * D.psiBar, tank: al }).aboveRating, true);
  near(r.psiMin, 50);
  near(r.ft3Min, 1.29);
  for (const patch of [
    { endBar: 201 },
    { endBar: 200 },
    { minutes: 0 },
    { stationBar: NaN },
    { stationBar: 850 },
    { depthM: -1 },
    { tank: { waterL: 0 } },
    { tank: null },
  ])
    assert.throws(() => Q.sac({ ...sample, ...patch }));
});
test('JB-115 freshwater AL80 total ballast follows body mass and exposure suit', () => {
  for (const [suit, lowLb, highLb] of [
    ['wet3', 9, 9],
    ['wet5', 18, 18],
    ['wet6', 18, 18],
    ['wet7', 21, 23],
    ['neoprene', 25, 28],
    ['light', 21, 23],
    ['heavy', 25, 32],
  ]) {
    assert.deepEqual(Q.ballast(180, suit), { lowLb, highLb });
    assert.ok(Q.ballast(200, suit).lowLb > lowLb);
  }
  near(Q.ballast(81.6466266 / Q.kgPerLb, 'heavy').highLb * Q.kgPerLb, 14.51495584);
  for (const v of [undefined, NaN, '80', 0, -9, Infinity]) assert.throws(() => Q.ballast(v, 'wet3'));
  assert.throws(() => Q.ballast(180, 'other'));
});
