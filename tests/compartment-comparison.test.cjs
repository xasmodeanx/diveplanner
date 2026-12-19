'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { segment, predict, gradients, projection } = require('../tools/pressure.cjs');
const { trials } = require('../tools/matrix.cjs');
const { demo } = require('../tools/compare.cjs');
const start = Array(16).fill(0.79 * (0.85 - 0.0627));
const states = [4, 5].map((t) => segment(start, 0, 30, 2, 0.85, 21, t));
test('JB-090 paired nitrogen constants through descent, hold and ascent', () => {
  // Independent midpoint integration at 0.05 s with pressures in bar.
  for (const [i, t] of [4, 5].entries()) {
    assert.ok(Math.abs(states[i][0] - [0.98195586, 0.91634334][i]) < 1e-7);
    const q = predict(states[i], 0.85, 30, 21, 85, 10, t);
    assert.ok(Math.abs(q.failure.bar + 0.00021616) < 1e-7);
    assert.equal(q.failure.compartment, 2);
    assert.equal(q.minutes, 11);
    assert.equal(q.nearest, 12);
    assert.equal(predict(states[i], 0.85, 30, 21, 85, 9, t).minutes, 12);
  }
  assert.deepEqual(states[0].slice(1), states[1].slice(1));
  const g = gradients([2.5, ...start.slice(1)], 0.85, 30, 85, 5);
  assert.equal(g.surface.compartment, 1);
  assert.ok(Math.abs(g.surface.value - (2.5 - 0.85) / (1.1696 + 0.85 / 0.5578 - 0.85)) < 1e-12);
  assert.deepEqual(
    trials(states, 0.85, 30, 21, 85, 10).map((x) => [x.value, x.fail, x.tissue, x.nearest]),
    [
      [11, 12, 2, 12],
      [11, 12, 2, 12],
      [10, 11, 2, 10],
      [9, 10, 1, 10],
    ],
  );
});
test('JB-091 first failed minute stays distinct from display, missing and capped results', () => {
  const q = (s, m = 30) => predict(s, 0.85, m, 21, 85, 'instant', 5);
  assert.equal(q(start, 0).status, 'surface');
  assert.equal(q(start, 1).status, 'capped');
  const outside = q(Array(16).fill(4));
  assert.equal(outside.status, 'outside');
  assert.equal(outside.firstViolation, 0);
  assert.equal(outside.minutes, null);
  // Solve T1's crossing analytically just either side of half a minute.
  const target = 0.85 + 0.85 * (1.1696 + 0.85 / 0.5578 - 0.85),
    inspired = 0.79 * (0.85 + 30 * 0.0980665 - 0.0627);
  for (const minutes of [0.49999, 0.50001]) {
    const s = [inspired + (target - inspired) * 2 ** (minutes / 5), ...start.slice(1)];
    const r = q(s);
    assert.equal(r.minutes, 0);
    assert.equal(r.firstViolation, 1);
    assert.equal(r.failure.compartment, 1);
    assert.equal(r.nearest, Number(minutes > 0.5));
  }
  for (const bad of [0, 6, '5', null, undefined])
    assert.throws(() => predict(start, 0.85, 30, 21, 85, 10, bad));
  assert.throws(() => predict(start, 0.85, 30, 21, 85, 0, 4));
  assert.throws(() => projection(start, 0.85, 30, 21, 85, 'instant'));
  assert.throws(() => trials([start], 0.85, 30, 21, 85, 10));
  assert.throws(() => trials(states, 0.85, 30, 21, undefined, 10));
});
test('JB-092 synthetic clocks, cap status and all original projections remain independent', () => {
  const data = demo();
  for (const run of data.runs) {
    const { trace, deep } = run.predictions;
    assert.equal(trace.length, run.frames.length);
    for (const [sec, rows] of trace.entries()) {
      assert.equal(rows[0].value, run.frames[sec].ndl);
      assert.equal(rows.length, 4);
    }
    assert.equal(deep[0].rule, run.rate);
    assert.equal(deep[2].rule, 'instant');
  }
  assert.equal(data.runs[2].predictions.deep[3].tissue, 1);
  assert.equal(data.runs[2].predictions.trace[90][0].tissue, 5);
  assert.notEqual(data.runs[2].frames[90].lead, 5);
});
test('JB-091 machine precision ties keep the immediate test distinct from zero whole minutes', () => {
  for (const delta of [-1e-8, 0, 1e-8]) {
    const q = predict([1.93199252348512 + delta, ...start.slice(1)], 0.75, 30, 21, 67, 'instant', 5);
    assert.equal(q.firstViolation, delta > 0 ? 0 : 1);
  }
});
test('JB-091 preserve the strict direct-ascent comparison for a nearly saturated initial state', () => {
  const v = [3.2735997941508344, ...Array(15).fill(0.62)];
  assert.equal(projection(v, 0.85, 30, 21, 85, 10).status, 'outside');
});
