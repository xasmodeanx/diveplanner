// JB-081–082. Source-only, one station, nitrogen/oxygen, one mix per dive.
// See docs/DESIGN.md. No data from links, pro fields or storage.
'use strict';
const { path } = require('../src/profile.js');
const { tissueHistory, segment, gradients, projection } = require('./pressure.cjs');

// Compile a checked history once. Queries take zero-based dive index and
// elapsed minutes from descent. All output vectors are detached snapshots.
function computer(options) {
  if (!options || Object.keys(options).sort().join() !== 'dives,high,low,stationBar')
    throw TypeError('Expected stationBar, dives, low and high');
  const { stationBar, dives, low, high } = options;
  if (!Number.isInteger(low) || !Number.isInteger(high) || low < 1 || high > 100 || low > high)
    throw RangeError('Expected ordered gradient factors in percent');
  const histories = tissueHistory(stationBar, dives);
  const paths = dives.map((d) => ({ points: path(d.knots, d.unit), oxygen: d.oxygen }));
  function at(index, min) {
    if (!Number.isInteger(index) || index < 0 || index >= paths.length) throw RangeError('Unknown dive');
    const { points, oxygen } = paths[index],
      end = points.at(-1).min;
    if (!Number.isFinite(min) || min < 0 || min > end) throw RangeError('Elapsed time outside dive');
    const i = points.findIndex((p) => p.min >= min);
    const a = points[Math.max(i - 1, 0)],
      b = points[i];
    const metres = min === b.min ? b.m : a.m + ((b.m - a.m) * (min - a.min)) / (b.min - a.min);
    const history = histories[index];
    const prev = i <= 1 ? history.startBar : history.legs[i - 2].nitrogenBar;
    const nitrogenBar = segment(prev, a.m, metres, min - a.min, stationBar, oxygen);
    const metrics = gradients(nitrogenBar, stationBar, metres, high);
    return {
      index,
      min,
      end,
      metres,
      stationBar,
      oxygen,
      nitrogenBar,
      low,
      high,
      ...metrics,
      lowCeilingM: gradients(nitrogenBar, stationBar, metres, low).ceilingM,
      ndl: projection(nitrogenBar, stationBar, metres, oxygen, high),
    };
  }
  return Object.freeze({ at });
}
module.exports = { computer };
