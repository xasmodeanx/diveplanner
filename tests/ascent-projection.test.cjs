'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { demo, compare } = require('../tools/compare.cjs');
const { predict } = require('../tools/pressure.cjs');
const { runs } = demo();
test('JB-098 same state, gas, pressure and high factor across three projections', () => {
  const [sea, slow, base, low] = runs;
  assert.deepEqual(base.ascentTrials, slow.ascentTrials);
  // Cross-checked by independent numerical integration of the demo exposure.
  const rows = base.ascentTrials;
  assert.deepEqual(rows[90], { 9: 63, 10: 62, surface: 60 });
  assert.deepEqual(rows[130], { 9: 31, 10: 31, surface: 27 });
  assert.deepEqual(rows[610], { 9: 27, 10: 27, surface: 24 });
  assert.deepEqual(sea.ascentTrials[130], { 9: 36, 10: 36, surface: 33 });
  assert.deepEqual(low.ascentTrials[130], { 9: 24, 10: 23, surface: 20 });
  for (const r of runs) {
    assert.equal(r.ascentTrials.length, 961);
    for (const [t, trial] of r.ascentTrials.entries()) {
      const f = r.frames[t];
      assert.equal(trial[r.rate], f.ndl);
      for (const rule of [9, 10, 'instant']) {
        const p = predict(f.n2, r.station, f.depth, 21, r.limit, rule, 4);
        assert.equal(trial[rule === 'instant' ? 'surface' : rule], p.minutes ?? p.status);
      }
    }
  }
});
test('JB-099 whole minutes stay independent of nearest rounding and sample cadence', () => {
  const trial = runs[1].ascentTrials;
  assert.equal(runs[1].predictions.trace[130][0].nearest, 32);
  assert.equal(trial[130][9], 31);
  assert.deepEqual(trial[77], { 9: 89, 10: 88, surface: 87 });
  const numeric = trial.filter((x) => Number.isInteger(x[9]) && Number.isInteger(x[10]));
  assert.equal(numeric.length, 592);
  assert.equal(numeric.filter((x) => x[9] === x[10] + 1).length, 211);
});
test('JB-100 separate caps, outside, zero, invalid rates and local traces', () => {
  const a = runs[1].ascentTrials;
  assert.deepEqual(a[74], { 9: 'capped', 10: 98, surface: 96 });
  assert.deepEqual(a[0], { 9: 'surface', 10: 'surface', surface: 'surface' });
  assert.deepEqual(a.at(-1), a[0]);
  const state = Array(16).fill(0.6);
  const surface = (rule) => predict(state, 0.85, 30, 21, 85, rule, 4);
  state[0] = 2.62910806930693;
  assert.equal(surface('instant').minutes, 0);
  state[0] += 1e-6;
  assert.equal(surface('instant').status, 'outside');
  for (const rule of [0, 11, '9', null, undefined]) assert.throws(() => surface(rule), RangeError);
  const local = compare(
    {
      unit: 'm',
      stationBar: 0.85,
      oxygen: 21,
      low: 50,
      high: 85,
      rows: [
        [0, 0, null, null],
        [2, 1, null, null],
      ],
    },
    [[0.85, 10]],
  );
  assert.equal('ascentTrials' in local.runs[0], false);
});
