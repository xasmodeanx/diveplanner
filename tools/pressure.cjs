// JB-B6-5. Numerical research only. Excluded from the website.
// ZH-L16C nitrogen (4 min first tissue) table cross-check:
// https://wrobell.dcmod.org/decotengu/_modules/decotengu/model.html#ZH_L16C_GF
'use strict';
const { pressure } = require('../src/gas.js');
const {
  halves,
  vapour,
  within,
  load,
  ascent,
  advance,
  segment,
  gradients,
  projection,
  predict,
} = require('../src/nitrogen.js');

// Absolute station pressure in bar. Fixed fresh water density of 1000 kg/m³.
// Reject unsupported histories and gases instead of treating them as air.
function pressures(options) {
  const { depth, unit, stationBar, oxygenFraction, history } = options;
  const metres = unit === 'ft' ? depth * 0.3048 : depth;
  if (
    Object.keys(options).length !== 5 ||
    !['m', 'ft'].includes(unit) ||
    !Number.isFinite(depth) ||
    history !== 'air-equilibrium'
  )
    throw Error('Unsupported profile');
  return pressure(within(metres, 0, 40), within(stationBar, 0.65, 1.1), within(oxygenFraction, 0.21, 0.4));
}

// Experimental square dive. Treat all non-O₂ as N₂. Fixed GF throughout.
// Hold time starts after descent. Return the worst margin on the entire ascent.
// For linear ascent the derivative has at most one root. Check it and both ends.
function margin(options, hold) {
  const { metres, ambientBar } = pressures(options);
  if (metres < 1) throw RangeError('Depth outside research fixture');
  within(hold, 0, 240);
  const { stationBar, oxygenFraction } = options;
  const down = metres / 15,
    up = metres / 9,
    gf = 0.85;
  const n = 1 - oxygenFraction;
  const start = (stationBar - vapour) * n;
  const bottom = (ambientBar - vapour) * n;
  const state = halves.map((half) =>
    load(0.79 * (stationBar - vapour), start, (bottom - start) / down, down, Math.LN2 / half),
  );
  const { bar, compartment } = ascent(state, stationBar, ambientBar, n, up, gf, hold);
  return { bar, compartment };
}

// Last whole hold minute before first violation. Null means no boundary
// inside the 240-minute experiment. No stops, residual loading or gas budget.
function ndlExperiment(options) {
  for (let min = 0; min <= 240; min++) {
    if (margin(options, min).bar < 0) return { holdMinutes: min === 0 ? null : min - 1, firstViolation: min };
  }
  return { holdMinutes: null, firstViolation: null };
}
module.exports = { pressures, margin, ndlExperiment };

// JB-074. Offline ZH-L16C N2 replay. History starts in air equilibrium,
// at one station. Use air for explicit surface intervals. Return bar of N2
// after each leg and interval. No implied ascent advice or time clearance.
function tissueHistory(stationBar, dives) {
  const { path } = require('../src/profile.js');
  within(stationBar, 0.65, 1.1);
  if (!Array.isArray(dives) || !dives.length || dives.length > 20) throw new RangeError('Expected dives');
  let tension = halves.map(() => 0.79 * (stationBar - vapour));
  return Array.from(dives, (d, i) => {
    if (
      !d ||
      Object.keys(d).length !== 4 ||
      !['unit', 'knots', 'oxygen', 'intervalMin'].every((k) => Object.hasOwn(d, k))
    )
      throw new TypeError('Unsupported history');
    const points = path(d.knots, d.unit);
    const n = 1 - within(d.oxygen, 21, 40) / 100;
    const gap = within(d.intervalMin, i ? 1 : 0, i ? 1440 : 0);
    tension = tension.map((p, j) => load(p, 0.79 * (stationBar - vapour), 0, gap, Math.LN2 / halves[j]));
    const start = tension;
    const legs = points.slice(1).map((p, k) => {
      const prior = points[k];
      tension = advance(tension, prior.m, p.m, p.min - prior.min, stationBar, n);
      return { minutes: p.min, nitrogenBar: tension };
    });
    return { startBar: start, legs };
  });
}
module.exports.tissueHistory = tissueHistory;

module.exports.predict = predict;
module.exports.segment = segment;
module.exports.gradients = gradients;
module.exports.projection = projection;
module.exports.halfMinutes = Object.freeze(halves);
