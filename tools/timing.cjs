// JB-093. Sample-and-hold clock for the synthetic trace. All times are
// integer seconds from the first sample. A phase shifts the first tick.
// Return null before that tick. Never extrapolate from a future sample.
'use strict';
function lastTick(second, period, phase = 0) {
  if (
    !Number.isSafeInteger(second) ||
    second < 0 ||
    !Number.isSafeInteger(period) ||
    period < 1 ||
    period > 12 ||
    !Number.isSafeInteger(phase) ||
    phase < 0 ||
    phase >= period
  )
    throw RangeError('Invalid timing experiment');
  return second < phase ? null : second - ((second - phase) % period);
}

// Precompute only time indices. The page looks up the chosen run at
// both instants and keeps reference readings on their own clock.
function schedules(seconds) {
  if (!Number.isInteger(seconds) || seconds < 1 || seconds > 14400) throw RangeError('Invalid clock range');
  return [1, 2, 4, 5, 6, 8, 10, 12].map((period) => ({
    period,
    at: Array.from({ length: seconds + 1 }, (_, t) => lastTick(t, period)),
  }));
}
module.exports = { lastTick, schedules };
