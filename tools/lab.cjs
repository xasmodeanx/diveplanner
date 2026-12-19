// JB-083. Local-only synthetic virtual computer. Generate a standalone
// preview on stdout, or stream the same cases as JSON with --json.
'use strict';
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { computer } = require('./computer.cjs');
const { halfMinutes } = require('./pressure.cjs');
const { examplePair } = require('../src/profile.js');
const cove = require('../src/cove.js');

// Use the published illustration's exact profile, independent of cylinders.
const knots = cove.compile(30, 21, 0.85, examplePair()).points.map((p) => [p.min, p.m]);
const routes = {
  cove: knots,
  bench: [
    [0, 0],
    [2, 30],
    [22, 30],
    [25, 0],
  ],
};
function cases() {
  const frames = {};
  for (const [route, points] of Object.entries(routes))
    for (const stationBar of [0.85, 1.01325])
      for (const oxygen of [21, 32])
        for (const gap of [0, 30, 60, 180])
          for (const high of [70, 85, 100]) {
            const dives = [{ knots: points, unit: 'm', oxygen, intervalMin: gap }];
            if (gap) dives.unshift({ knots, unit: 'm', oxygen: 21, intervalMin: 0 });
            const model = computer({ dives, stationBar, low: 50, high });
            const key = [route, stationBar, oxygen, gap, high].join('/');
            frames[key] = Array.from({ length: points.at(-1)[0] * 2 + 1 }, (_, i) => {
              const f = model.at(dives.length - 1, i / 2);
              return {
                min: f.min,
                metres: f.metres,
                ambient: f.ambientBar,
                tissues: f.nitrogenBar,
                current: f.current.value,
                surface: f.surface.value,
                lead: f.current.compartment,
                surfaceLead: f.surface.compartment,
                low: f.lowCeilingM,
                high: f.ceilingM,
                status: f.ndl.status,
                minutes: f.ndl.minutes,
              };
            });
          }
  return { model: 'ZH-L16C · nitrogen', ascentMMin: 9, halfMinutes, frames };
}
function render() {
  const page = readFileSync(join(__dirname, 'lab.html'), 'utf8');
  const data = JSON.stringify(cases()).replaceAll('<', '\\u003c');
  return page.replace("'RESEARCH_FIXTURES'", () => data);
}
if (require.main === module) {
  const args = process.argv.slice(2);
  if (!args.length) process.stdout.write(render());
  else if (args.length === 1 && args[0] === '--json') process.stdout.write(JSON.stringify(cases()));
  else {
    process.stderr.write('Expected no arguments for HTML or --json for fixtures.\n');
    process.exitCode = 2;
  }
}
module.exports = { cases, render };
