// JB-084. Offline trace investigation. Never load a file or network input in
// the public build. Each row is [elapsed s, freshwater m, NDL min, GF %].
'use strict';
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { evaluate, synthetic } = require('./snapshots.cjs');
const { segment, projection, gradients, predict } = require('./pressure.cjs');

function check(ok) {
  if (!ok) throw RangeError('Invalid comparison trace');
}
function validate({ stationBar, oxygen, high, low, rows }) {
  check(Number.isInteger(low) && low > 0 && low <= high);
  check(Number.isFinite(stationBar) && stationBar >= 0.65 && stationBar <= 1.1);
  check(
    Number.isFinite(oxygen) &&
      oxygen >= 21 &&
      oxygen <= 40 &&
      Number.isInteger(high) &&
      high >= 1 &&
      high <= 100,
  );
  check(Array.isArray(rows) && rows.length >= 2 && rows.length <= 7201);
  for (const [i, row] of rows.entries()) {
    check(Array.isArray(row) && row.length === 4);
    const [s, m, n, g] = row;
    check(s === 2 * i && Number.isFinite(m) && m >= 0 && m <= 40);
    check(n === null || (Number.isInteger(n) && n >= 0 && n <= 99));
    check(g === null || (Number.isInteger(g) && g >= -500 && g <= 254));
  }
}
// Depth is piecewise linear. Only actual rows can supply reference values.
// A second is an inspection interval, not a claim about sample accuracy.
function replay(trace, stationBar, rate) {
  const { oxygen, high, low, rows } = trace;
  let state = Array(16).fill(0.79 * (stationBar - 0.0627)),
    last = rows[0][1];
  return Array.from({ length: rows.at(-1)[0] + 1 }, (_, sec) => {
    const i = Math.floor(sec / 2);
    const depth = sec % 2 ? (rows[i][1] + rows[i + 1][1]) / 2 : rows[i][1];
    if (sec) state = segment(state, last, depth, 1 / 60, stationBar, oxygen);
    last = depth;
    const g = gradients(state, stationBar, depth, high);
    const q = projection(state, stationBar, depth, oxygen, high, rate);
    return {
      depth,
      pressure: g.ambientBar,
      ndl: q.minutes ?? q.status,
      gf: g.current.value * 100,
      surface: g.surface.value * 100,
      surfaceLead: g.surface.compartment,
      ceiling: g.ceilingM,
      lowCeiling: gradients(state, stationBar, depth, trace.low).ceilingM,
      lead: g.current.compartment,
      n2: state,
    };
  });
}
function differences(rows, frames, metric, visit) {
  const offset = metric === 'ndl' ? 2 : 3;
  let capSplit = null;
  let count = 0,
    first = null,
    prior = null,
    largest = null,
    matches = 0;
  for (const row of rows) {
    const sec = row[0],
      reference = row[offset],
      value = frames[sec][metric];
    if (
      metric === 'ndl' &&
      capSplit === null &&
      ((reference === 99 && typeof value === 'number') ||
        (reference !== null && reference !== 99 && value === 'capped'))
    )
      capSplit = sec;
    if (reference === null || typeof value !== 'number' || (metric === 'ndl' && reference === 99)) continue;
    const delta = (metric === 'gf' ? Math.round(value) : value) - reference;
    visit?.(sec, delta);
    count++;
    if (delta === 0) matches++;
    else if (first === null) first = { sec, prior, delta };
    if (largest === null || Math.abs(delta) > Math.abs(largest.delta)) largest = { sec, delta };
    prior = sec;
  }
  return { count, matches, first, largest, capSplit };
}
function compare(trace, variants, snapshots) {
  check(
    trace &&
      Object.keys(trace).sort().join() === 'high,low,oxygen,rows,stationBar,unit' &&
      trace.unit === 'm',
  );
  check(Array.isArray(variants) && variants.length >= 1 && variants.length <= 4);
  for (const v of variants)
    check(
      Array.isArray(v) &&
        (v.length === 2 || (v.length === 3 && Number.isInteger(v[2]) && v[2] >= trace.low && v[2] <= 100)) &&
        [9, 10].includes(v[1]) &&
        Number.isFinite(v[0]) &&
        v[0] >= 0.65 &&
        v[0] <= 1.1,
    );
  validate(trace);
  const { stationBar, oxygen, high, low, rows } = trace;
  return {
    stationBar,
    oxygen,
    high,
    low,
    rows: rows.map((row) => row.slice()),
    runs: variants.map(([station, rate, limit = high]) => {
      const frames = replay({ ...trace, high: limit }, station, rate);
      const run = {
        station,
        rate,
        limit,
        frames,
        ndl: differences(rows, frames, 'ndl'),
        gf: differences(rows, frames, 'gf'),
      };
      if (snapshots !== undefined) run.snapshots = evaluate(run, oxygen, snapshots);
      return run;
    }),
  };
}
// JB-101–103. Fixed demo legs start at the profile knots. Only paired
// two-second readings count. Deltas are model minus reference in minutes.
function gapGroups(rows, run) {
  const group = (key) => ({ key, higher: 0, same: 0, lower: 0, peak: null });
  const legs = [0, 120, 600, 720].map(group);
  const tissues = new Map();
  function add(bucket, sec, delta) {
    bucket[delta > 0 ? 'higher' : delta < 0 ? 'lower' : 'same']++;
    if (Math.abs(delta) > Math.abs(bucket.peak?.delta ?? 0)) bucket.peak = { sec, delta };
  }
  differences(rows, run.frames, 'ndl', (sec, delta) => {
    const tissue = run.predictions.trace[sec].find((x) => x.rule === run.rate && x.t1 === 4).tissue;
    check(Number.isInteger(tissue) && tissue >= 1 && tissue <= 16);
    if (!tissues.has(tissue)) tissues.set(tissue, group(tissue));
    add(
      legs.findLast((x) => x.key <= sec),
      sec,
      delta,
    );
    add(tissues.get(tissue), sec, delta);
  });
  for (const [i, leg] of legs.entries()) {
    const end = legs[i + 1]?.key ?? Infinity;
    const scheduled = rows.filter(([t]) => t >= leg.key && t < end).length;
    leg.skipped = scheduled - leg.lower - leg.same - leg.higher;
  }
  const capped = rows.filter(([sec, , n]) => n === 99 || run.frames[sec].ndl === 'capped').length;
  return { capped, legs, tissues: [...tissues.values()].sort((a, b) => a.key - b.key) };
}
// JB-085. Synthetic reference sampled every two seconds. All controls vary
// just one assumption relative to the reference or reproduce it exactly.
function demo() {
  const rows = Array.from({ length: 481 }, (_, i) => {
    const t = 2 * i;
    const m = t < 120 ? t / 6 : t < 600 ? 20 : t < 720 ? 20 - (t - 600) / 8 : t < 900 ? 5 : (960 - t) / 12;
    return [t, m, null, null];
  });
  const trace = { unit: 'm', stationBar: 0.85, oxygen: 21, low: 50, high: 85, rows };
  const reference = replay(trace, 0.85, 10);
  for (const row of rows) {
    const f = reference[row[0]];
    row[2] = f.ndl === 'capped' ? 99 : typeof f.ndl === 'number' ? f.ndl : null;
    row[3] = Math.round(f.gf);
  }
  const example = compare(
    trace,
    [
      [1.01325, 10],
      [0.85, 9],
      [0.85, 10],
      [0.85, 10, 75],
    ],
    synthetic(reference, trace.oxygen),
  );
  const { matrix } = require('./matrix.cjs');
  const { depthTrials } = require('./smoothing.cjs');
  for (const run of example.runs) {
    run.predictions = matrix(run, trace.oxygen);
    run.gaps = gapGroups(rows, run);
    run.depthTrials = depthTrials(run, trace.oxygen);
    // JB-098. Keep the four-minute tissue history fixed. Only compute
    // the other speed. The matrix already tested no gas exchange.
    const other = run.rate === 10 ? 9 : 10;
    run.ascentTrials = run.frames.map(({ depth, n2, ndl }, t) => {
      const q = predict(n2, run.station, depth, trace.oxygen, run.limit, other, 4);
      const surface = run.predictions.trace[t].find((x) => x.rule === 'instant' && x.t1 === 4);
      return { [run.rate]: ndl, [other]: q.minutes ?? q.status, surface: surface.value };
    });
  }
  // JB-093. No timing fixtures in the recorded comparison path.
  example.schedules = require('./timing.cjs').schedules(rows.at(-1)[0]);
  example.engineCheck = require('./engines.cjs').examples();
  return example;
}
// JB-086. Local reference rendering is separate from the fixed public CLI.
function render(data, recorded = false) {
  const page = readFileSync(join(__dirname, '..', 'compare.html'), 'utf8');
  check(page.split("'TRACE_DATA'").length === 2);
  if (recorded)
    check(data.rows.every(([t, , n, g]) => (t >= 10 || n === null) && (g === null || (g >= 2 && g <= 100))));
  const json = JSON.stringify({
    ...data,
    recorded,
    engineCheck: recorded ? undefined : data.engineCheck,
  }).replaceAll('<', '\\u003c');
  return page.replace("'TRACE_DATA'", () => json);
}
if (require.main === module) {
  const args = process.argv.slice(2);
  if (!args.length) process.stdout.write(render(demo()));
  else if (args.length === 1 && args[0] === '--json') process.stdout.write(JSON.stringify(demo()));
  else {
    process.stderr.write('Use no arguments for the synthetic page or --json for the same data.\n');
    process.exitCode = 2;
  }
}
module.exports = { compare, demo, render };
