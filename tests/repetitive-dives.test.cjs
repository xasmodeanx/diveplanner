'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { computer } = require('../tools/computer.cjs');
const { segment, gradients, projection } = require('../tools/pressure.cjs');
const { cases } = require('../tools/lab.cjs');
const dive = {
  knots: [
    [0, 0],
    [2, 30],
    [22, 30],
    [25, 0],
  ],
  unit: 'm',
  oxygen: 21,
  intervalMin: 0,
};
const base = { stationBar: 0.85, low: 50, high: 85, dives: [dive] };
const repeat = (intervalMin, oxygen = 21) => ({ ...base, dives: [dive, { ...dive, oxygen, intervalMin }] });
const near = (x, y, tol = 1e-9) => assert.ok(Math.abs(x - y) < tol, x + ' ≠ ' + y);

// Independent numerical oracle. Integrate the differential equation with
// fourth-order Runge-Kutta at <=1 s, without the closed form or gas helpers.
const times = [4, 8, 12.5, 18.5, 27, 38.3, 54.3, 77, 109, 146, 187, 239, 305, 390, 498, 635];
function simulate(legs) {
  return times.map((half) => {
    let t = (0.85 - 0.0627) * 0.79;
    for (const [from, to, min, o2 = 21] of legs) {
      const count = Math.ceil(min * 60),
        dt = min / count;
      const change = (depth, p) =>
        ((dt * Math.log(2)) / half) * (((0.85 + depth * 0.0980665 - 0.0627) * (100 - o2)) / 100 - p);
      for (let j = 0; j < count; j++) {
        const d = (x) => from + ((to - from) * (j + x)) / count;
        const a = change(d(0), t),
          b = change(d(0.5), t + a / 2),
          c = change(d(0.5), t + b / 2),
          e = change(d(1), t + c);
        t += (a + 2 * b + 2 * c + e) / 6;
      }
    }
    return t;
  });
}
const prior = [
  [0, 30, 2],
  [30, 30, 20],
  [30, 0, 3],
  [0, 0, 30],
];
test('JB-081 carry each compartment through the gap then seek into EAN32', () => {
  const opts = repeat(30, 32),
    c = computer(opts);
  for (const [min, legs] of [
    [0, prior],
    [1.5, [...prior, [0, 22.5, 1.5, 32]]],
    [11.25, [...prior, [0, 30, 2, 32], [30, 30, 9.25, 32]]],
    [25, [...prior, [0, 30, 2, 32], [30, 30, 20, 32], [30, 0, 3, 32]]],
  ]) {
    const f = c.at(1, min);
    simulate(legs).forEach((v, i) => near(f.nitrogenBar[i], v));
  }
  const f = c.at(1, 11.25);
  opts.dives[1].oxygen = 35;
  c.at(1, 11.25).nitrogenBar.fill(0);
  c.at(0, 0);
  assert.deepEqual(c.at(1, 11.25), f);
});
test('JB-081 no future credit, equivalent feet and metres, explicit history', () => {
  const f = computer(base).at(0, 10);
  for (const knots of [
    [
      [0, 0],
      [2, 30],
      [10, 30],
      [12, 8],
      [25, 0],
    ],
    dive.knots,
  ]) {
    const g = computer({
      ...base,
      dives: [{ ...dive, knots: knots.map(([m, d]) => [m, d / 0.3048]), unit: 'ft' }],
    }).at(0, 10);
    near(g.metres, f.metres);
    g.nitrogenBar.forEach((v, i) => near(v, f.nitrogenBar[i]));
    near(g.ndl.failure.bar, f.ndl.failure.bar);
  }
  assert.equal(computer(repeat(5)).at(1, 2).ndl.minutes, 0);
  assert.equal(computer(repeat(30)).at(1, 2).ndl.minutes, 9);
  assert.equal(computer(base).at(0, 2).ndl.minutes, 12);
});
test('JB-082 last passing and first failing ascent independently integrated on dive two', () => {
  const { ndl } = computer(repeat(30)).at(1, 2);
  // Sixth compartment, A=0.5043 and B=0.8434. At the surface on both ascents.
  for (const [n, result] of [
    [9, ndl.prior],
    [10, ndl.failure],
  ]) {
    const final = simulate([...prior, [0, 30, 2], [30, 30, n], [30, 0, 30 / 9]]);
    assert.equal(result.compartment, 6);
    near(result.ascentMin, 30 / 9);
    near(result.bar, 0.85 + 0.85 * (0.5043 + 0.85 / 0.8434 - 0.85) - final[5]);
  }
  assert.ok(ndl.prior.bar >= 0 && ndl.failure.bar < 0);
});
test('JB-082 signed gradients, ceiling and projection have separate meanings', () => {
  const c = computer(base);
  const f = c.at(0, 2);
  assert.ok(f.current.value < 0);
  assert.equal(c.at(0, 0).ndl.status, 'surface');
  assert.equal(c.at(0, 0.5).ndl.status, 'capped');
  assert.equal(c.at(0, 14).ndl.minutes, 0);
  assert.equal(c.at(0, 15).ndl.status, 'outside');
  assert.equal(c.at(0, 15).ndl.minutes, null);
  assert.equal(computer({ ...base, stationBar: 1.01325 }).at(0, 2).ndl.minutes, 14);
  const late = c.at(0, 22),
    g = computer({ ...base, low: 70 }).at(0, 22);
  assert.deepEqual(g.ndl, late.ndl);
  assert.ok(late.lowCeilingM > g.lowCeilingM && g.lowCeilingM > late.ceilingM);
  const v = Array(16).fill(0.6);
  v[0] = 3;
  const metrics = gradients(v, 0.85, 10, 85);
  assert.equal(metrics.current.compartment, 1);
  near(metrics.current.value, (3 - 1.830665) / (1.2599 + 1.830665 / 0.505 - 1.830665));
  near(metrics.surface.value, (3 - 0.85) / (1.2599 + 0.85 / 0.505 - 0.85));
  near(metrics.ceilingM, ((3 - 0.85 * 1.2599) / (0.15 + 0.85 / 0.505) - 0.85) / 0.0980665);
  const initial = f.nitrogenBar.slice();
  assert.notEqual(projection(initial, 0.85, 30, 21, 85, 10).failure.bar, f.ndl.failure.bar);
  assert.deepEqual(initial, f.nitrogenBar);
});
test('JB-081 and JB-082 reject missing or unsupported inputs', () => {
  for (const x of [
    { low: 86 },
    { high: 101 },
    { high: 0.85 },
    { helium: 0 },
    { stationBar: NaN },
    { dives: [dive, dive] },
    { dives: [{ ...dive, oxygen: 0.21 }] },
    { dives: [{ ...dive, stationBar: 0.9 }] },
  ])
    assert.throws(() => computer({ ...base, ...x }));
  const c = computer(base);
  for (const [i, t] of [
    [0, -1],
    [0, 26],
    [1, 0],
    [0.5, 0],
    [0, NaN],
  ])
    assert.throws(() => c.at(i, t));
  assert.throws(() => segment(Array(16).fill(0.6), 0, 5, 0, 0.85, 21));
  const extreme = computer({
    ...base,
    dives: [
      dive,
      {
        ...dive,
        knots: [
          [0, 0],
          [1, 1],
          [2, 0],
        ],
        intervalMin: 1,
      },
    ],
  });
  assert.throws(() => extreme.at(1, Number.MIN_VALUE));
  assert.equal(extreme.at(1, 1e-9).ndl.status, 'outside');
  const state = Array(16).fill(0.62);
  assert.throws(() => projection(state, 0.85, Number.MIN_VALUE, 21, 85));
  assert.throws(() => segment(state, 0, 40, Number.MIN_VALUE, 0.85, 21));
  assert.throws(() => gradients(Array(16), 0.85, 10, 85));
  assert.throws(() => projection([0.6], 0.85, 10, 21, 85));
});
test('JB-083 all synthetic timelines are complete and finite', () => {
  const { frames } = cases();
  assert.equal(Object.keys(frames).length, 96);
  // The lab pairs the 30 minute Cove with the deep fixture. Integrate
  // those actual legs separately, including the 60 minute surface gap.
  const path = require('../src/cove.js').compile(
    30,
    21,
    0.85,
    require('../src/profile.js').examplePair(),
  ).points;
  const legs = path.slice(1).map((p, i) => [path[i].m, p.m, p.min - path[i].min]);
  const deep = frames['bench/0.85/32/60/85'][20];
  simulate([...legs, [0, 0, 60], [0, 30, 2, 32], [30, 30, 8, 32]]).forEach((v, i) =>
    near(deep.tissues[i], v),
  );
  for (const [key, rows] of Object.entries(frames)) {
    assert.equal(rows.length, key.startsWith('cove/') ? 61 : 51);
    assert.equal(rows.at(-1).status, 'surface');
    rows.forEach((row, i) => {
      assert.equal(row.min, i / 2);
      assert.equal(row.tissues.length, 16);
      assert.ok(row.tissues.every((v) => Number.isFinite(v) && v > 0 && v <= 3.5));
      assert.equal(row.status === 'boundary', Number.isInteger(row.minutes));
    });
  }
});
