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
