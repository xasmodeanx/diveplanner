// JB-095. Causal depth trials for the offline comparison. Depth is
// pressure-equivalent freshwater metres. A window is exactly six
// [elapsed seconds, metres] samples, oldest first, spanning ten seconds.
'use strict';
const { projection } = require('./pressure.cjs');

function depths(window) {
  if (!Array.isArray(window) || window.length !== 6) throw RangeError('Expected six depth samples');
  let sum = 0,
    weighted = 0;
  for (let i = 0; i < 6; i++) {
    const pair = window[i];
    if (!Array.isArray(pair) || pair.length !== 2) throw TypeError('Expected a depth pair');
    const [s, d] = pair;
    if (
      !Number.isSafeInteger(s) ||
      s < 0 ||
      s % 2 ||
      s !== window[0][0] + 2 * i ||
      !Number.isFinite(d) ||
      d < 0 ||
      d > 40
    )
      throw RangeError('Invalid two-second depth series');
    sum += d;
    weighted += (i + 1) * d;
  }
  return { latest: window[5][1], mean: sum / 6, recent: weighted / 21 };
}

// JB-096. Read one previously validated frame's nitrogen tensions (bar).
// Change only the depth from which to project the hold and ascent.
// Preserve true surfacing even if the trailing average remains positive.
function trial(window, state, station, oxygen, limit, rate) {
  const { latest, mean, recent } = depths(window);
  if (latest === 0) return null;
  function estimate(depth) {
    const q = projection(state, station, depth, oxygen, limit, rate);
    return { depth, value: q.minutes ?? q.status };
  }
  return { mean: estimate(mean), recent: estimate(recent) };
}

// JB-097. Fixed synthetic run only. Index by original two-second row.
// Odd interpolated frames are never used as extra depth samples.
function depthTrials({ frames, station, limit, rate }, oxygen) {
  const samples = frames.filter((_, t) => t % 2 === 0).map(({ depth }, i) => [i * 2, depth]);
  return samples.map((_, i) =>
    i < 5 ? null : trial(samples.slice(i - 5, i + 1), frames[i * 2].n2, station, oxygen, limit, rate),
  );
}
module.exports = { depths, trial, depthTrials };
