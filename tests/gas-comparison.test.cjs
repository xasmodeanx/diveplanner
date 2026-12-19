const test = require('node:test');
const assert = require('node:assert/strict');
const { example, cylinder } = require('../src/gas.js');
const { margin, ndlExperiment } = require('../tools/pressure.cjs');
const near = (x, y, eps = 1e-6) => assert.ok(Math.abs(x - y) < eps, x + ' differs from ' + y);

// Independent trapezoid integrals. Free gas at one atm, pressure in gauge bar.
test('JB-068 five legs including 15 ft stop, absolute pressures and both cylinders', () => {
  for (const [feet, stationBar, legs, total, finish12, finish10, air, ean] of [
    [
      45,
      0.85,
      [24.7320910991, 779.8952292524, 31.5262933628, 69.1946134241, 9.693858469],
      915.0420856075,
      122.7361338965,
      107.2833606758,
      0.454938883731,
      0.69324020378,
    ],
    [
      45,
      1.01325,
      [27.3839187823, 837.8967096373, 34.4727685664, 77.8948354819, 11.1670960708],
      988.8153285387,
      116.5069056965,
      99.8082868358,
      0.488773080622,
      0.744797075233,
    ],
    [
      60,
      0.85,
      [37.8315520354, 939.1941324648, 53.3587282566, 69.1946134241, 9.693858469],
      1109.27288465,
      106.3357708024,
      87.6029249628,
      0.547863243938,
      0.834839228858,
    ],
    [
      60,
      1.01325,
      [41.3673222797, 997.1956128497, 57.778441062, 77.8948354819, 11.1670960708],
      1185.403307744,
      99.9075082024,
      79.8890098428,
      0.581697440829,
      0.886396100311,
    ],
  ]) {
    for (const [oxygen, ata] of [
      [21, air],
      [32, ean],
    ]) {
      const data = example({ feet, stationBar, oxygen });
      near(data.minutes, feet === 45 ? 25.4384 : 26.2512);
      near(data.stop, 4.572);
      near(data.usedL, total);
      near(data.bottom.oxygenAta, ata, 1e-9);
      near(data.bottom.oxygenBar, ata * 1.01325, 1e-9);
      assert.equal(data.phases.length, 5);
      legs.forEach((value, i) => near(data.phases[i].litres, value));
      assert.equal(data.phases[3].minutes, 3);
      assert.equal(data.phases[1].minutes, 20);
      for (const [i, finish] of [finish12, finish10].entries()) {
        const tank = data.cylinders[i];
        near(tank.finish, finish);
        near(tank.difference, finish - 50);
        near(tank.sac, (stationBar === 0.85 ? [1.275, 1.53] : [1.519875, 1.82385])[i]);
      }
    }
  }
});
test('JB-069 closed inputs and signed differences before rounding', () => {
  const fixture = { feet: 45, stationBar: 0.85, oxygen: 21 };
  for (const option of [
    { feet: 46 },
    { feet: '45' },
    { oxygen: 40 },
    { stationBar: NaN },
    { depth: 45 },
    { duration: 20 },
    { history: 'air-equilibrium' },
  ])
    assert.throws(() => example({ ...fixture, ...option }));
  const delta = (marker) => cylinder(10, 200, marker, 1185.403307744, 1.01325, 18).difference;
  near(delta(80), -0.1109901572);
  assert.equal(delta(delta(0)), 0);
  assert.ok(delta(79.88901) < 0);
});
// RK4 reference integration at 4096 and 8192 steps per segment.
// No stop here. Hold time after descent. Check both sides of the boundary.
test('JB-B6-5 JB-069 direct ascent research stays independent of the gas examples', () => {
  for (const [depth, stationBar, oxygenFraction, last, compartment, before, after] of [
    [45, 0.85, 0.21, 76, 6, 0.001844702757384, -0.002802236361716],
    [45, 0.85, 0.32, 157, 7, 0.001182328969659, -0.000198742442127],
    [45, 1.01325, 0.21, 91, 6, 0.000294225030722, -0.003247950817478],
    [45, 1.01325, 0.32, 234, 8, 0.000702112056287, -0.00016601747151],
    [60, 0.85, 0.21, 39, 4, 0.005088668032084, -0.005858639658008],
    [60, 0.85, 0.32, 67, 6, 0.001577089669479, -0.004189424386759],
    [60, 1.01325, 0.21, 47, 4, 0.000842628201277, -0.007269451173468],
    [60, 1.01325, 0.32, 81, 6, 0.003710477161611, -0.000695275195568],
  ]) {
    const params = { depth, stationBar, oxygenFraction, unit: 'ft', history: 'air-equilibrium' };
    assert.deepEqual(ndlExperiment(params), { holdMinutes: last, firstViolation: last + 1 });
    for (const [hold, expected] of [
      [last, before],
      [last + 1, after],
    ]) {
      const result = margin(params, hold);
      assert.equal(result.compartment, compartment);
      near(result.bar, expected, 1e-9);
    }
  }
});
