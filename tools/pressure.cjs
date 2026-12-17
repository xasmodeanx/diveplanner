// JB-B6-5. Numerical research only. Excluded from the website.
// ZH-L16C nitrogen (4 min first tissue) table cross-check:
// https://wrobell.dcmod.org/decotengu/_modules/decotengu/model.html#ZH_L16C_GF
'use strict';
const { pressure } = require('../src/gas.js');
const halves = [4, 8, 12.5, 18.5, 27, 38.3, 54.3, 77, 109, 146, 187, 239, 305, 390, 498, 635];
const a = [
  1.2599, 1, 0.8618, 0.7562, 0.62, 0.5043, 0.441, 0.4, 0.375, 0.35, 0.3295, 0.3065, 0.2835, 0.261, 0.248,
  0.2327,
];
const b = [
  0.505, 0.6514, 0.7222, 0.7825, 0.8126, 0.8434, 0.8693, 0.891, 0.9092, 0.9222, 0.9319, 0.9403, 0.9477,
  0.9544, 0.9602, 0.9653,
];
// JB-090. Pair the nitrogen half-time (min) with its a (bar) and b.
// Engan table 5.6, rows 1 and 1b. T2–T16 are identical in both trials.
const original = { halves, a, b };
const alternate = { halves: [5, ...halves.slice(1)], a: [1.1696, ...a.slice(1)], b: [0.5578, ...b.slice(1)] };
function table(t1) {
  if (t1 === 4) return original;
  if (t1 === 5) return alternate;
  throw RangeError('Unknown T1 trial');
}
const vapour = 0.0627;
function within(v, lo, hi) {
  if (!Number.isFinite(v) || v < lo || v > hi) throw RangeError('Outside research fixture');
  return v;
}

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

// Exact solution to dP/dt = k(Pinspired - P) for a linear segment.
// Tensions in bar, rates in bar/min, time in minutes.
function load(initial, inspired, rate, minutes, k) {
  return initial + rate * minutes + (inspired - initial - rate / k) * -Math.expm1(-k * minutes);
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

// JB-082. Signed minimum allowed-minus-actual N2 (bar) over a constant
// depth hold and a linear ascent. Station and ambient are absolute bar.
// Callers check the starting point separately before projecting a hold.
function ascent(state, stationBar, ambientBar, n, up, gf, hold, { halves, a, b } = original) {
  const bottom = (ambientBar - vapour) * n;
  // With no transit time compare the post-hold tension directly at
  // station pressure. No tissue exchange during the pressure change.
  const ascentRate = up ? (stationBar - ambientBar) / up : 0;
  const rate = ascentRate * n;
  let worst = { bar: Infinity };
  halves.forEach((half, i) => {
    const k = Math.LN2 / half;
    const tissue = load(state[i], bottom, 0, hold, k);
    const slope = 1 - gf + gf / b[i];
    if (!up) {
      const bar = slope * stationBar + gf * a[i] - tissue;
      if (bar < worst.bar) worst = { bar, compartment: i + 1, ascentMin: 0 };
      return;
    }
    const root = (slope * ascentRate - rate) / (k * (bottom - tissue) - rate);
    const times = [0, up];
    if (root > 0 && root < 1) times.push(-Math.log(root) / k);
    for (const t of times) {
      if (t > up) continue;
      const bar = slope * (ambientBar + t * ascentRate) + gf * a[i] - load(tissue, bottom, rate, t, k);
      if (bar < worst.bar) worst = { bar, compartment: i + 1, ascentMin: t };
    }
  });
  if (!Number.isFinite(worst.bar)) throw RangeError('Unrepresentable ascent margin');
  return worst;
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

// JB-081. Shared linear exposure for full legs and partial replay. Inputs
// already validated by tissueHistory or the bounded segment adapter.
function advance(state, from, to, minutes, stationBar, n, { halves } = original) {
  if (!minutes) return state.slice();
  const inspired = (m) => (pressure(m, stationBar, 1 - n).ambientBar - vapour) * n;
  const initial = inspired(from),
    slope = (inspired(to) - initial) / minutes;
  if (!Number.isFinite(slope)) throw RangeError('Unrepresentable pressure change');
  return state.map((t, j) => within(load(t, initial, slope, minutes, Math.LN2 / halves[j]), 0, 6));
}
function vector(state) {
  if (!Array.isArray(state) || state.length !== 16) throw TypeError('Expected sixteen nitrogen tensions');
  return Array.from(state, (x) => within(x, 0, 6));
}
// Copy one validated exposure forward. Depth in freshwater metres, time
// in minutes, oxygen in percent. Explicit input state, no inferred history.
function segment(state, from, to, minutes, stationBar, oxygen, t1 = 4) {
  if (minutes === 0 && from !== to) throw RangeError('Depth changed without elapsed time');
  return advance(
    vector(state),
    within(from, 0, 40),
    within(to, 0, 40),
    within(minutes, 0, 240),
    within(stationBar, 0.65, 1.1),
    1 - within(oxygen, 21, 40) / 100,
    table(t1),
  );
}
// Fixed-GF ceiling sensitivity and signed supersaturation fractions.
// One-based compartment numbers. A negative fraction is not a display code.
function gradients(tensions, stationBar, metres, gfPercent, t1 = 4) {
  const { a, b } = table(t1);
  const state = vector(tensions);
  const gf = within(gfPercent, 1, 100) / 100;
  const ambient = pressure(within(metres, 0, 40), within(stationBar, 0.65, 1.1), 0.21).ambientBar;
  const fraction = (p, i) => (state[i] - p) / (a[i] + p / b[i] - p);
  function maximum(fn) {
    const values = state.map((_, i) => fn(i));
    const value = Math.max(...values);
    return { value, compartment: values.indexOf(value) + 1 };
  }
  const requiredBar = maximum((i) => (state[i] - gf * a[i]) / (1 - gf + gf / b[i]));
  return {
    ambientBar: ambient,
    current: maximum((i) => fraction(ambient, i)),
    surface: maximum((i) => fraction(stationBar, i)),
    requiredBar,
    ceilingM: Math.max(0, (requiredBar.value - stationBar) / pressure(1, 0, 0.21).ambientBar),
  };
}
// JB-082. Direct-ascent research query at the cursor. One constant GF high.
// First failed WHOLE additional hold, no stops or future profile samples.
// Search in order since residual tissues need not all be on-gassing.
function projection(tensions, stationBar, metres, oxygen, high, ascentMMin = 9) {
  if (![9, 10].includes(ascentMMin)) throw RangeError('Unknown ascent fixture');
  const { nearest, ...result } = predict(tensions, stationBar, metres, oxygen, high, ascentMMin, 4);
  return result;
}
// JB-090/091. Explicit scenario in bar, freshwater m, O2 %, constant GF
// high %, rate in m/min or 'instant', T1 in minutes. The half-minute
// check estimates nearest display rounding, with equality counted as
// passing. The main boundary and margin always use unrounded pressures.
function predict(tensions, stationBar, metres, oxygen, high, rule, t1) {
  if (![9, 10, 'instant'].includes(rule)) throw RangeError('Unknown projection rule');
  const model = table(t1);
  const state = vector(tensions);
  const n = 1 - within(oxygen, 21, 40) / 100,
    gf = within(high, 1, 100) / 100;
  const ambient = pressure(within(metres, 0, 40), within(stationBar, 0.65, 1.1), 1 - n).ambientBar;
  if (!metres) return { status: 'surface', minutes: null };
  if (ambient === stationBar) throw RangeError('Submerged pressure indistinguishable from surface');
  const test = (hold) => {
    const margin = ascent(
      state,
      stationBar,
      ambient,
      n,
      rule === 'instant' ? 0 : metres / rule,
      gf,
      hold,
      model,
    );
    // Keep legacy ascent comparisons strict. Bound surface check noise in both
    // minute tests. This bound in bar is far below input precision.
    if (rule === 'instant' && Math.abs(margin.bar) <= 1e-14) margin.bar = 0;
    return margin;
  };
  let prior = null;
  for (let hold = 0; hold <= 99; hold++) {
    const result = test(hold);
    if (result.bar < 0)
      return {
        status: hold ? 'boundary' : 'outside',
        minutes: hold ? hold - 1 : null,
        firstViolation: hold,
        nearest: hold ? hold - Number(test(hold - 0.5).bar < 0) : null,
        prior,
        failure: result,
      };
    prior = result;
  }
  return { status: 'capped', minutes: null, through: 99, prior };
}
module.exports.predict = predict;
module.exports.segment = segment;
module.exports.gradients = gradients;
module.exports.projection = projection;
module.exports.halfMinutes = Object.freeze(halves);
