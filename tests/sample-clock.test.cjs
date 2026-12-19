'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { lastTick, schedules } = require('../tools/timing.cjs');
const { demo } = require('../tools/compare.cjs');

test('JB-093 clock starts at its own phase and never reads ahead', () => {
  for (let p = 1; p <= 12; p++)
    for (let phase = 0; phase < p; phase++) {
      let tick = null,
        next = phase;
      for (let t = 0; t <= 960; t++) {
        if (t === next) {
          tick = t;
          next += p;
        }
        assert.equal(lastTick(t, p, phase), tick);
      }
    }
  for (const args of [
    [-1, 4],
    [1.5, 2],
    [1, 0],
    [10, 13],
    [1, 4, -1],
    [1, 4, 4],
    [1, NaN],
    [1, '4'],
    [1, 2, 0.5],
    [Number.MAX_SAFE_INTEGER + 1, 5],
  ])
    assert.throws(() => lastTick(...args), RangeError);
  for (const n of [0, 1.5, 14401, NaN]) assert.throws(() => schedules(n), RangeError);
});
test('JB-093/094 held NDL and its failing tissue have the same origin', () => {
  const { runs, rows, schedules } = demo();
  const run = runs[1];
  const at = (time, p) => run.predictions.trace[schedules.find((s) => s.period === p).at[time]][0];
  assert.deepEqual(
    schedules.map((s) => s.period),
    [1, 2, 4, 5, 6, 8, 10, 12],
  );
  for (const { period, at: times } of schedules) {
    assert.equal(times.length, run.frames.length);
    for (let t = 0; t < times.length; t++) assert.equal(times[t], Math.floor(t / period) * period);
  }
  for (const [t, p, n, tissue] of [
    [90, 1, 63, 5],
    [90, 4, 66, 6],
    [90, 12, 72, 6],
    [91, 5, 63, 5],
    [96, 12, 54, 5],
  ]) {
    const q = at(t, p);
    assert.deepEqual([q.value, q.tissue], [n, tissue]);
  }
  assert.equal(rows[45][2], 62);
  assert.equal(
    rows.some(([s]) => s === 91),
    false,
  );
  assert.equal(at(0, 4).value, 'surface');
  assert.equal(at(74, 4).value, 'capped');
  assert.equal(at(121, 5).value, at(121, 1).value);
  assert.notEqual(lastTick(121, 5), 121);
  assert.equal(at(960, 12).value, 'surface');
});
test('JB-094 staging rejects redirected timing helper', (t) => {
  const fs = require('node:fs'),
    path = require('node:path'),
    os = require('node:os');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'clock-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const root = path.resolve(__dirname, '..'),
    source = path.join(temp, 'source');
  fs.mkdirSync(source);
  for (const part of [
    'tools',
    'src',
    'assets',
    'vendor',
    'index.html',
    'style.css',
    'LICENSE',
    'compare.html',
  ])
    fs.cpSync(path.join(root, part), path.join(source, part), { recursive: true });
  const target = path.join(source, 'tools', 'timing.cjs');
  fs.unlinkSync(target);
  fs.symlinkSync(path.join(root, 'tools', 'timing.cjs'), target);
  const result = require('node:child_process').spawnSync(
    'python3',
    ['tools/stage.py', path.join(temp, 'stage')],
    { cwd: source, encoding: 'utf8' },
  );
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Expected a regular source file at .*timing\.cjs/);
});
