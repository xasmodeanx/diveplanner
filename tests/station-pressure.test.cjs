const test = require('node:test');
const assert = require('node:assert/strict');
const { pressures, margin, ndlExperiment } = require('../tools/pressure.cjs');
const O = require('../src/outing.js');
const fixture = { depth: 45, unit: 'ft', stationBar: 0.85, oxygenFraction: 0.32, history: 'air-equilibrium' };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' differs from ' + b);

test('JB-B6-5 absolute station pressure, dry oxygen and equivalent lengths', () => {
  const p = pressures(fixture);
  near(p.ambientBar, 2.195080114);
  near(p.oxygenBar, 0.70242563648);
  near(p.oxygenAta, 0.69324020378);
  near(pressures({ ...fixture, depth: 0 }).oxygenBar, 0.272);
  near(pressures({ ...fixture, depth: 13.716, unit: 'm' }).ambientBar, p.ambientBar);
  for (const delta of [
    { unit: 'ftt' },
    { depth: -1 },
    { depth: '45' },
    { stationBar: NaN },
    { oxygenFraction: 32 },
    { history: 'recent-dive' },
    { stationBar: undefined },
    { helium: 0.1 },
  ])
    assert.throws(() => ndlExperiment({ ...fixture, ...delta }));
});
// Independent RK4 run at both 2048 and 8192 steps/segment, fixed GF 85%.
test('JB-B6-5 direct ascent, last whole hold and next minute straddle reference boundary', () => {
  for (const [depth, oxygenFraction, holdMinutes, compartment, before, after] of [
    [30, 0.21, 12, 2, 0.01123374177, -0.03567635126],
    [30, 0.32, 19, 3, 0.02491150932, -0.00348267613],
    [13.716, 0.21, 76, 6, 0.00184470276, -0.00280223636],
  ]) {
    const profile = { ...fixture, depth, unit: 'm', oxygenFraction };
    assert.deepEqual(ndlExperiment(profile), { holdMinutes, firstViolation: holdMinutes + 1 });
    assert.equal(margin(profile, holdMinutes).compartment, compartment);
    near(margin(profile, holdMinutes).bar, before);
    near(margin(profile, holdMinutes + 1).bar, after);
  }
});
test('JB-B6-2 timed invitation variants, corruption and Denver DST gaps/folds', () => {
  const e = {
    date: '2027-01-12',
    goal: O.goals[2],
    system: 'SI',
    profile: { depth: ['15', 'm'] },
    meet: 'Bay A',
    host: '',
    message: '',
  };
  assert.match(O.encode(e), /^#invite=1\./);
  for (const time of ['00:00', '08:00', '20:15', '23:59']) {
    const hash = O.encode({ ...e, time });
    assert.match(hash, /^#invite=2\./);
    assert.deepEqual(O.decode(hash), { ...e, time });
    assert.throws(() => O.decode(hash.replace('=2', '=1')));
  }
  for (const [date, time] of [
    ['2027-03-14', '02:30'],
    ['2027-11-07', '01:30'],
    [e.date, '24:00'],
    [e.date, '9:10'],
  ])
    assert.throws(() => O.encode({ ...e, date, time }));
});
