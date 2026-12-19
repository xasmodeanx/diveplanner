// JB-087/088. Input pressures are one-based T1..T16 in bar, timestamps
// are integer seconds on the comparison clock (first depth sample = 0).
'use strict';
const { segment, projection } = require('./pressure.cjs');

// Test only the T1 loading response to a different half-time. Independent
// midpoint approximation for linear depth during each one-second step.
// No change to any projection coefficients or NDL calculation.
function fiveMinute(previous, from, to, oxygen) {
  const inspired = ((from.pressure + to.pressure) / 2 - 0.0627) * (1 - oxygen / 100);
  return previous + (inspired - previous) * -Math.expm1(-Math.LN2 / 300);
}
function synthetic(frames, oxygen) {
  let slow = frames[0].n2[0];
  const samples = [];
  for (const [sec, f] of frames.entries()) {
    if (sec) slow = fiveMinute(slow, frames[sec - 1], f, oxygen);
    if ([0, 241, 480, 719, 960].includes(sec)) {
      const n2 = f.n2.slice();
      n2[0] = slow;
      samples.push({ sec, n2 });
    }
  }
  return { unit: 'bar', origin: 'first-sample', samples };
}
function check(ok) {
  if (!ok) throw RangeError('Unsupported nitrogen snapshot series');
}
function validate(series, end) {
  check(
    series &&
      Object.keys(series).sort().join() === 'origin,samples,unit' &&
      series.unit === 'bar' &&
      series.origin === 'first-sample',
  );
  check(Array.isArray(series.samples) && series.samples.length > 0 && series.samples.length <= end + 1);
  let previous = -1;
  for (const s of series.samples) {
    check(
      s &&
        Object.keys(s).sort().join() === 'n2,sec' &&
        Number.isInteger(s.sec) &&
        s.sec > previous &&
        s.sec <= end,
    );
    check(Array.isArray(s.n2) && s.n2.length === 16);
    for (const x of s.n2) check(Number.isFinite(x) && x > 0 && x <= 6);
    previous = s.sec;
  }
}
// Keep the initial snapshot separate from subsequent evidence. Project
// all three states at the same depth with identical gas and ascent rules.
function evaluate(run, oxygen, series) {
  const { frames, station, limit, rate } = run;
  validate(series, frames.length - 1);
  const { samples } = series;
  let t = samples[0].sec,
    state = samples[0].n2.slice(),
    slow = state[0];
  return samples.map(({ sec, n2 }, i) => {
    while (t < sec) {
      const a = frames[t++],
        b = frames[t];
      state = segment(state, a.depth, b.depth, 1 / 60, station, oxygen);
      slow = fiveMinute(slow, a, b, oxygen);
    }
    const f = frames[sec];
    const hold = (v) => {
      const p = projection(v, station, f.depth, oxygen, limit, rate);
      return p.minutes ?? p.status;
    };
    const delta = state.map((x, j) => x - n2[j]);
    return {
      sec,
      initial: i === 0,
      n2: n2.slice(),
      seeded: state.slice(),
      slow,
      delta: i ? delta : null,
      largest: i ? delta.map(Math.abs).indexOf(Math.max(...delta.map(Math.abs))) + 1 : null,
      seededHold: hold(state),
      snapshotHold: hold(n2),
    };
  });
}
module.exports = { evaluate, synthetic };
