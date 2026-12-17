const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../src/profile.js');
const gas = require('../src/gas.js');
const { tissueHistory } = require('../tools/pressure.cjs');
const near = (a, b, t = 1e-9) => assert.ok(Math.abs(a - b) < t, a + ' differs from ' + b);
const knots = [
  [0, 0],
  [1, 30],
  [5, 30],
  [6, 45],
  [12, 45],
  [14, 30],
  [18, 30],
  [19, 15],
  [22, 15],
  [23, 0],
];
const diver = { tank: { waterL: 12 }, startBar: 200, rate: { litresMin: 18 } };
const input = { knots, unit: 'ft', stationBar: 0.85, oxygen: 21, divers: [diver] };
test('JB-071 multilevel integral, independent station and dry oxygen references', () => {
  const p = D.example('wall', 21, 0.85);
  const end = p.at(23),
    bottom = p.at(12);
  near(end.divers[0].usedL, 725.633192686899);
  near(end.divers[0].remainingBar, 138.7293472925);
  near(bottom.divers[0].usedL, 416.164994007402);
  near(bottom.divers[0].remainingBar, 164.8600683185);
  near(bottom.ambientBar, 2.195080114);
  near(bottom.oxygenAta, 0.454938883731);
  for (const [time, expected] of [
    [19, 637.356180701702],
    [22, 706.550794125833],
  ]) {
    const state = p.at(time);
    near(state.divers[1].usedL, expected);
    near(state.metres, 4.572);
  }
  assert.equal(p.at(22).index, 8);
  assert.equal(p.at(19).index, 7);
  assert.deepEqual(p.at(12), bottom);
  for (const time of [0.5, 19, 20.75, 22]) near(p.at(time).oxygenAta, p.at(19).oxygenAta);
});
test('JB-071 equivalent units, pressure SAC on a different source tank, split leg and rated gas', () => {
  const psiPerBar = 14.503773773022;
  const physical = D.compile(input);
  const converted = structuredClone(input);
  converted.unit = 'm';
  converted.knots = knots.map(([min, z]) => [min, z * 0.3048]);
  converted.knots.splice(1, 0, [0.5, 4.572]);
  converted.divers = [
    {
      ...diver,
      rate: { ft3Min: 0.635664001 },
      tank: { ratedFt3: (12 * 200) / 1.01325 / 28.316846592, ratedPsi: 200 * psiPerBar },
    },
    { ...diver, rate: { source: { waterL: 10 }, referenceBar: 0.85, barMin: 1.53 } },
    { ...diver, rate: { source: { waterL: 12 }, referenceBar: 1.01325, barMin: 1.519875 } },
  ];
  const p = D.compile(converted);
  converted.knots[1][1] = 99;
  converted.divers[0].rate.ft3Min = 100;
  for (let s = 0; s <= 1380; s++) {
    const a = physical.at(s / 60),
      b = p.at(s / 60);
    near(a.metres, b.metres);
    for (const d of b.divers) {
      near(a.divers[0].usedL, d.usedL, 1e-6);
      near(a.divers[0].remainingBar, d.remainingBar, 1e-6);
    }
  }
});
test('JB-071 JB-068 existing comparison profiles match all legs, both gauges and mixes', () => {
  for (const feet of [45, 60])
    for (const stationBar of [0.85, 1.01325])
      for (const oxygen of [21, 32]) {
        const p = D.example(String(feet), oxygen, stationBar);
        const x = gas.example({ feet, oxygen, stationBar });
        let gasL = 0;
        x.phases.forEach((v, i) => {
          gasL += v.litres;
          near(p.at(p.points[i + 1].min).divers[0].usedL, gasL);
        });
        near(x.minutes, p.end);
        near(p.at(p.points[1].min).oxygenBar, x.bottom.oxygenBar);
        p.at(p.end).divers.forEach((d, i) => near(d.remainingBar, x.cylinders[i].finish));
      }
});
test('JB-071 reject incomplete references, unsupported units, gas, histories and bad times', () => {
  for (const edit of [
    { unit: 'feet' },
    { oxygen: 0.32 },
    { oxygen: 99 },
    { stationBar: 0 },
    {
      knots: [
        [0, 0],
        [1, 20],
        [1, 0],
      ],
    },
    {
      knots: [
        [0, 0],
        [1, 10],
        [2, 1],
      ],
    },
    {
      knots: [
        [0, 0],
        [1, NaN],
        [2, 0],
      ],
    },
    { divers: [] },
    { helium: 0 },
  ])
    assert.throws(() => D.compile({ ...input, ...edit }));
  for (const rate of [
    { barMin: 1.275 },
    { referenceBar: 0.85, barMin: 1.275 },
    { source: { waterL: 12 }, barMin: 1.275 },
    { litresMin: '18' },
    { litresMin: 18, ft3Min: 1 },
    { ft3Min: Infinity },
  ])
    assert.throws(() => D.compile({ ...input, divers: [{ ...diver, rate }] }));
  for (const t of [-1, '0', NaN, 23.000001]) assert.throws(() => D.compile(input).at(t));
  const empty = D.compile({ ...input, divers: [{ ...diver, startBar: 10 }] }).at(23).divers[0];
  assert.equal(empty.remainingBar, 0);
  near(empty.shortfallL, 725.633192686899 - 120 / 1.01325);
});
// Simpson integration of the full inspired N2 history at 256 and 512
// subdivisions per minute. At end of dive 1, after the gap, and dive 2.
test('JB-074 repetitive N2 history, air interval and independent 16-compartment fixtures', () => {
  const dive = { unit: 'ft', knots, oxygen: 21, intervalMin: 0 };
  const [one, two] = tissueHistory(0.85, [dive, { ...dive, intervalMin: 60 }]);
  const check = (actual, expected) => {
    assert.equal(actual.length, 16);
    expected.forEach((v, i) => near(actual[i], v));
  };
  check(one.startBar, Array(16).fill(0.621967));
  check(
    one.legs.at(-1).nitrogenBar,
    [
      1.141251623403, 1.171632232576, 1.108391370503, 1.023661601265, 0.937653776205, 0.865558994166,
      0.805265057181, 0.757338042274, 0.720774701067, 0.697228057509, 0.681495273597, 0.669015746521,
      0.659125779076, 0.651208247712, 0.644977915934, 0.640081615867,
    ],
  );
  check(
    two.startBar,
    [
      0.621982847309, 0.625003500104, 0.63942808982, 0.664388155642, 0.689622147342, 0.704205570037,
      0.707184351471, 0.700845191552, 0.68943319388, 0.678572594935, 0.669625034048, 0.661501447472,
      0.654389195519, 0.648250523963, 0.643134288626, 0.638933229988,
    ],
  );
  check(
    two.legs.at(-1).nitrogenBar,
    [
      1.141251917867, 1.172046148431, 1.113268633271, 1.041581229165, 0.975139671254, 0.919796580819,
      0.868801066152, 0.821464742696, 0.779060951666, 0.747978148554, 0.725258672421, 0.705999097558,
      0.689896792365, 0.676439019871, 0.665478311444, 0.656627192261,
    ],
  );
  for (const delta of [{ intervalMin: 1 }, { oxygen: 100 }, { helium: 0 }])
    assert.throws(() => tissueHistory(0.85, [{ ...dive, ...delta }]));
  assert.throws(() => tissueHistory(0.85, [dive, dive]));
});
test('JB-071 JB-074 time spacing includes the declared minimum after a nonzero timestamp', () => {
  const check = (end) =>
    D.path(
      [
        [0, 0],
        [1, 10],
        [end, 20],
        [2, 0],
      ],
      'm',
    );
  assert.equal(check(1.000001)[2].min, 1.000001);
  assert.throws(() => check(1.000000999999));
});
