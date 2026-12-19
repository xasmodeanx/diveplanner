const test = require('node:test');
const assert = require('node:assert/strict');
const { freeSwim } = require('../src/instrument.js');

// JB-166–169. Independent reference: 77.4 ft³ of gas at 1 atm and
// a 3,000 psi rating. 18 L/min breathed at freshwater pressure.
const psiPerMinute = (depth) =>
  (3000 * 18 * (0.85 + (depth * 1000 * 9.80665) / 100000)) / (1.01325 * 77.4 * 28.316846592);

test('JB-166 pressure follows actual linear changes and stationary time', () => {
  const swim = freeSwim();
  assert.equal(swim.projection().status, 'surface');
  swim.step(10, 0);
  const minute = swim.step(10, 60);
  assert.ok(Math.abs(minute.psi - 2955.48563555) < 1e-6);
  const deep = swim.step(30, 60);
  assert.ok(Math.abs(deep.psi - (3000 - psiPerMinute(10) - psiPerMinute(20))) < 1e-6);
  const before = swim.projection();
  swim.step(30, 600);
  assert.ok(swim.projection().minutes < before.minutes);
  const retry = freeSwim();
  retry.step(10, 0);
  assert.deepEqual(retry.step(10, 60), minute);
  assert.throws(() => retry.step(42, 1), RangeError);
  assert.throws(() => retry.step(10, NaN), RangeError);
  assert.deepEqual(retry.step(10, 0), minute);
});

test('JB-167 JB-168 JB-169 raw crossings, surface exception and independent restart', () => {
  for (const depth of [5, 10, 25]) {
    const swim = freeSwim();
    swim.step(depth, 0);
    const seconds = 60 / psiPerMinute(depth);
    assert.equal(swim.step(depth, 2499.99 * seconds).low, false);
    assert.equal(swim.step(depth, 0.02 * seconds).low, true);
    assert.equal(swim.step(depth, 299.98 * seconds).end, false);
    assert.equal(swim.step(depth, 0.02 * seconds).end, true);
    const restart = freeSwim();
    assert.deepEqual(restart.step(0, 0), { seconds: 0, metres: 0, psi: 3000, low: false, end: false });
  }
  const surface = freeSwim();
  assert.equal(surface.step(0, 2801 * 60 / psiPerMinute(0)).end, false);
  assert.equal(surface.step(1, 1).end, true);
});

test('JB-167 JB-168 exact crossings survive arithmetic roundoff', () => {
  for (const limit of [500, 200]) {
    const swim = freeSwim();
    swim.step(10, 0);
    const reading = swim.step(10, (3000 - limit) * 60 / psiPerMinute(10));
    assert.equal(reading.psi, limit);
    assert.equal(reading.low, true);
    assert.equal(reading.end, limit === 200);
  }
});
