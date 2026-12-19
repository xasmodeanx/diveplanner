'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { depths, trial, depthTrials } = require('../tools/smoothing.cjs');
const { demo } = require('../tools/compare.cjs');
const { segment } = require('../tools/pressure.cjs');
const windowAt = (ds) => ds.map((d, i) => [10 + 2 * i, d]);
test('JB-095 six original observations, recent weights in chronological order', () => {
  const w = windowAt([0, 0, 0, 0, 0, 21]);
  assert.deepEqual(depths(w), { latest: 21, mean: 3.5, recent: 6 });
  assert.equal(depths(windowAt([21, 0, 0, 0, 0, 0])).recent, 1);
  assert.equal(depths(windowAt([20, 19, 18, 18, 19, 20])).mean, 19);
  for (const v of [
    [],
    w.slice(1),
    [...w, [22, 3]],
    [...w.slice(0, 5), [18, 2]],
    [...w.slice(0, 5), [22, 2]],
    w.slice().reverse(),
    w.map(([t, d]) => [t + 1, d]),
    Array(6),
  ])
    assert.throws(() => depths(v));
  for (const m of [NaN, -1, Infinity, 40.01, null, '18'])
    assert.throws(() => depths(windowAt([2, 4, 6, 8, 10, m])));
});
test('JB-096 same state, different hold depths, direct ascent at 10 m/min', () => {
  // Independent analytic leg solutions for air at 0.85 bar, GF high 85%.
  const v = Array(16).fill(0.79 * (0.85 - 0.0627));
  const bottom = segment(v, 0, 20, 2, 0.85, 21);
  const pre = bottom.slice();
  const a = trial(windowAt([110, 112, 114, 116, 118, 120].map((t) => t / 6)), bottom, 0.85, 21, 85, 10);
  assert.deepEqual(bottom, pre);
  assert.ok(Math.abs(a.mean.depth - 115 / 6) < 1e-10);
  assert.ok(Math.abs(a.recent.depth - 175 / 9) < 1e-10);
  assert.deepEqual([a.mean.value, a.recent.value], [34, 33]);
  const level = segment(bottom, 20, 20, 8, 0.85, 21);
  const ascent = segment(level, 20, 18.75, 1 / 6, 0.85, 21);
  const b = trial(windowAt([20, 19.75, 19.5, 19.25, 19, 18.75]), ascent, 0.85, 21, 85, 10);
  assert.equal(b.mean.depth, 19.375);
  assert.ok(Math.abs(b.recent.depth - 115 / 6) < 1e-10);
  assert.deepEqual([b.mean.value, b.recent.value], [25, 26]);
  const shallow = windowAt([1, 1, 1, 1, 1, 1]);
  assert.equal(trial(shallow, v, 0.85, 21, 85, 10).mean.value, 'capped');
  assert.equal(trial(shallow, Array(16).fill(4), 0.85, 21, 85, 10).mean.value, 'outside');
  assert.equal(trial(windowAt([2, 1, 1, 1, 0.5, 0]), v, 0.85, 21, 85, 10), null);
});
test('JB-097 no interpolation, future samples or display settings in a depth window', () => {
  const { runs } = demo();
  const r = runs[2];
  assert.equal(r.depthTrials.length, 481);
  assert.deepEqual(r.depthTrials.slice(0, 5), Array(5).fill(null));
  assert.equal(r.depthTrials[5].mean.value, 'capped');
  assert.equal(r.depthTrials.at(-1), null);
  assert.deepEqual(
    [r.frames[120].ndl, r.depthTrials[60].mean.value, r.depthTrials[60].recent.value],
    [31, 34, 33],
  );
  assert.equal(r.frames[610].ndl, 27);
  for (const run of runs) {
    const level = run.depthTrials[65];
    assert.equal(level.mean.value, run.frames[130].ndl);
    assert.deepEqual(level.mean, level.recent);
  }
  const frames = r.frames.slice(0, 123).map((f, t) => (t % 2 || t > 120 ? { ...f, depth: 35 } : f));
  const alt = depthTrials({ ...r, frames }, 21);
  assert.deepEqual(alt.slice(0, 61), r.depthTrials.slice(0, 61));
  assert.notDeepEqual(alt[61], r.depthTrials[61]);
});
