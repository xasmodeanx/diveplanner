'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { compare, demo, render } = require('../tools/compare.cjs');
const { spawnSync } = require('node:child_process');
const params = { unit: 'm', stationBar: 0.85, oxygen: 21, low: 50, high: 85 };
const runs = [[0.85, 10]];
const check = (rows) => compare({ ...params, rows }, runs).runs[0];
test('JB-084 independently integrated first compartment at an interpolated second', () => {
  const rows = Array.from({ length: 61 }, (_, i) => [i * 2, i / 2, null, null]);
  const { frames, ndl, gf } = check(rows);
  const f = frames[37];
  assert.equal(f.depth, 9.25);
  assert.ok(Math.abs(f.pressure - 1.757115125) < 1e-9);
  assert.ok(Math.abs(f.n2[0] - 0.658927934982) < 1e-9);
  assert.ok(Math.abs(f.gf + 36.824476662) < 1e-7);
  assert.equal(ndl.count, 0);
  assert.equal(gf.count, 0);
});
test('JB-084 reference edits change comparisons only, after missing rows and caps', () => {
  const rows = [
    [0, 30, 99, null],
    [2, 30, null, null],
    [4, 30, 0, null],
    [6, 30, 0, null],
    [8, 30, 0, 0],
  ];
  const a = check(rows);
  rows[2][2] = a.frames[4].ndl;
  rows[3][2] = null;
  const b = check(rows);
  assert.deepEqual(a.frames, b.frames);
  assert.equal(b.ndl.count, 2);
  assert.deepEqual(b.ndl.first, { sec: 8, prior: 4, delta: b.frames[8].ndl });
  assert.equal(b.gf.count, 1);
  assert.equal(b.gf.first.delta, Math.round(b.frames[8].gf));
  const frozen = compare({ ...params, rows }, runs);
  rows[4][2] = 3;
  assert.equal(frozen.rows[4][2], 0);
});
test('JB-084 reject discontinuities, unsupported fields, units and malformed words', () => {
  const rows = [
    [0, 0, null, null],
    [2, 2, null, null],
  ];
  for (const patch of [
    { unit: 'ft' },
    { stationBar: 850 },
    { oxygen: 0.21 },
    { gasSwitch: true },
    { rows: [rows[0], [4, 5, 10, 8]] },
    { rows: [rows[0], [2, 2, null, 255]] },
    { rows: [rows[0], [2, 2, 100, 9]] },
  ]) {
    assert.throws(() => compare({ ...params, rows, ...patch }, runs));
  }
  assert.throws(() => compare({ ...params, rows }, [[0.85, 11]]));
});
test('JB-085 four controlled examples with different agreement and coverage', () => {
  const d = demo(),
    [station, rate, same, strict] = d.runs;
  assert.equal(d.rows.length, 481);
  assert.equal(rate.frames.length, 961);
  assert.deepEqual(rate.ndl.first, { sec: 90, prior: 88, delta: 1 });
  assert.equal(rate.ndl.capSplit, 74);
  assert.equal(same.ndl.capSplit, null);
  assert.equal(rate.frames[90].ndl, 63);
  assert.equal(same.frames[120].ndl, 31);
  assert.equal(strict.frames[120].ndl, 23);
  assert.ok(Math.abs(same.frames[120].gf + 48.545418) < 1e-6);
  assert.ok(Math.abs(same.frames[120].surface - 0.571389) < 1e-6);
  assert.ok(Math.abs(same.frames[120].pressure - 2.81133) < 1e-10);
  assert.ok(Math.abs(station.frames[120].pressure - 2.97458) < 1e-10);
  assert.notEqual(station.frames[120].ndl, same.frames[120].ndl);
  assert.equal(d.rows[45][2], 62);
  assert.equal(station.ndl.first.prior, null);
  assert.equal(station.ndl.largest.delta, 22);
  assert.equal(same.ndl.first, null);
  assert.equal(same.ndl.count, 297);
  assert.equal(rate.gf.matches, 481);
  assert.equal(same.frames[0].ndl, 'surface');
  assert.equal(rate.frames[4].ndl, 'capped');
  assert.equal(rate.frames[90].depth, 15);
  assert.equal(strict.limit, 75);
  assert.ok(strict.frames[120].ndl < same.frames[120].ndl);
  assert.equal(strict.frames[120].gf, same.frames[120].gf);
  assert.equal(strict.frames[120].surface, same.frames[120].surface);
  assert.notEqual(strict.frames[120].gf, strict.frames[120].surface);
  assert.equal(strict.gf.matches, 481);
  assert.match(render(d), /Example dive/);
});
test('JB-086 public CLI has no path or trace input', () => {
  const r = spawnSync(process.execPath, [require.resolve('../tools/compare.cjs'), 'log.csv'], {
    encoding: 'utf8',
  });
  assert.equal(r.status, 2);
  assert.equal(r.stdout, '');
  assert.doesNotMatch(r.stderr, /log.csv/);
});

test('JB-084 GF low affects only the low fixed ceiling and never the current gradient or direct ascent', () => {
  const rows = Array.from({ length: 601 }, (_, i) => [2 * i, Math.min(i / 2, 30), null, null]);
  const a = check(rows).frames.at(-1);
  const b = compare({ ...params, low: 40, rows }, runs).runs[0].frames.at(-1);
  assert.ok(b.lowCeiling > a.lowCeiling);
  assert.deepEqual({ ...a, lowCeiling: b.lowCeiling }, b);
  assert.throws(() => compare({ ...params, low: 86, rows }, runs));
});
test('JB-086 reject reused output, symlinked templates and unfiltered recorded-mode data', (t) => {
  const fs = require('node:fs'),
    path = require('node:path');
  const temp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'comparison-'));
  const dir = path.join(temp, 'source');
  fs.mkdirSync(dir);
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const root = path.resolve(__dirname, '..');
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
    fs.cpSync(path.join(root, part), path.join(dir, part), { recursive: true });
  const result = compare(
    {
      ...params,
      rows: [
        [0, 0, 0, 0],
        [2, 1, 99, 1],
      ],
    },
    runs,
  );
  assert.throws(() => render(result, true));
  for (const pair of [
    [0, null],
    [null, 0],
    [null, 1],
  ]) {
    const unfiltered = checkTrace(pair);
    assert.throws(() => render(unfiltered, true));
  }
  function checkTrace(pair) {
    return compare(
      {
        ...params,
        rows: [
          [0, 0, ...pair],
          [2, 1, null, null],
        ],
      },
      runs,
    );
  }
  const output = render(result);
  const target = path.join(dir, 'compare.html');
  const build = () =>
    spawnSync('python3', ['tools/stage.py', path.join(temp, 'stage')], { cwd: dir, encoding: 'utf8' });
  fs.writeFileSync(target, output);
  const bad = build();
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr, /Invalid comparison trace/);
  fs.unlinkSync(target);
  fs.symlinkSync(path.join(root, 'compare.html'), target);
  assert.match(build().stderr, /Expected a regular source file/);
});
