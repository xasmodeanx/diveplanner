// JB-090–092. Offline synthetic examples only. A projection never reads a
// future sample. Each variant starts in air equilibrium at its own station.
'use strict';
const { segment, predict } = require('./pressure.cjs');

// Paired histories, pressure in bar and depth in freshwater metres.
// Return four compact rows for the staged UI. Keep nonnumeric results
// explicit. Only a failed hold identifies a limiting compartment.
function trials(states, station, depth, oxygen, limit, rate) {
  if (![9, 10].includes(rate) || !Array.isArray(states) || states.length !== 2)
    throw RangeError('Unknown trial');
  return [rate, 'instant'].flatMap((rule) =>
    [4, 5].map((t1, i) => {
      const q = predict(states[i], station, depth, oxygen, limit, rule, t1);
      return {
        t1,
        rule,
        value: q.minutes ?? q.status,
        fail: q.firstViolation ?? null,
        tissue: q.failure?.compartment ?? null,
        nearest: q.nearest ?? null,
      };
    }),
  );
}
// Synthetic demo runs provide validated one-second depths, a 4-minute
// state at each instant and O2 in percent. Replay T1b independently.
// The second example is a separate linear two-minute descent from rest.
function matrix({ station, rate, limit, frames }, oxygen) {
  const start = Array(16).fill(0.79 * (station - 0.0627));
  let slow = start;
  const trace = frames.map(({ depth, n2 }, i) => {
    if (i) slow = segment(slow, frames[i - 1].depth, depth, 1 / 60, station, oxygen, 5);
    return trials([n2, slow], station, depth, oxygen, limit, rate);
  });
  const deep = trials(
    [4, 5].map((t) => segment(start, 0, 30, 2, station, oxygen, t)),
    station,
    30,
    oxygen,
    limit,
    rate,
  );
  return { trace, deep };
}
module.exports = { matrix, trials };
