const test = require('node:test');
const assert = require('node:assert/strict');
const Site = require('../src/site.js');
const Buddy = require('../src/instrument.js');
const O = require('../src/outing.js');
require('../src/world.js');

test('JB-116 span, true north, correction, cycle and reverse wrap', () => {
  const a = { x: 0, y: 0, z: 0 };
  const leg = (x, y, z, north = 0, add = 0, length = 5) => DiveWorld.leg(a, { x, y, z }, north, add, length);
  assert.deepEqual(leg(30, 0, -40), { feet: 50, cycles: 10, out: 37, back: 217 });
  assert.equal(leg(30, 12, -40).feet, Math.hypot(50, 12));
  assert.equal(leg(1, 0, 0, Math.PI / 2, -1).out, 359);
  assert.equal(leg(1, 0, 0, 0, 90).back, 0);
  assert.equal(leg(0, 20, 0).out, null);
  assert.throws(() => leg(10, 0, 1, 0, 0, 0));
});
test('JB-118 submerged track, stop, gas, oxygen, seek, caps and unit display', () => {
  for (const level of [4845, 4857.83, 4870]) {
    const { sample } = Buddy.build(level);
    const stop = Site.stopAt(level);
    const begin = sample(stop),
      end = sample(stop, 180);
    assert.ok(Math.abs(begin.metres - 4.572) < 1e-6);
    assert.ok(Math.abs(begin.ata - (0.21 * (0.85 + 4.572 * 0.0980665)) / 1.01325) < 1e-7);
    assert.ok(Math.abs((begin.remainingBar - end.remainingBar) / 0.06894757293168 - 94.71) < 0.01);
    assert.equal(end.seconds - begin.seconds, 180);
    assert.ok(sample(stop + 0.000001).remainingBar < end.remainingBar);
    assert.equal(sample(1).seconds, 1830);
    assert.ok(Math.abs(sample(0).metres - 4.83 * 0.3048) < 1e-7);
    assert.deepEqual(sample(stop), begin);
    assert.equal(Buddy.screen(sample(0), false)[1], '3000 psi');
    assert.equal(Buddy.screen(sample(0), true)[1], '207 bar');
    assert.throws(() => sample(2));
    assert.throws(() => sample(stop, -1));
  }
  assert.equal(Buddy.clock(0.58, 0.9, 0), 957);
  const reference = Buddy.build(4857.83);
  // JB-118. Independent integration of the reference track, in psi.
  assert.ok(Math.abs(reference.sample(1).remainingBar / 0.06894757293168 - 1821.35) < 0.01);
  const s = reference.sample(0.36);
  assert.equal(s.ndl.minutes, 77);
  assert.equal(Buddy.screen({ ...s, ndl: { status: 'outside' } }, false)[2], 'NDL Limit exceeded');
  assert.equal(Buddy.screen({ ...s, ndl: { status: 'boundary', minutes: 0 } }, true)[2], 'NDL 0 min');
});
test('JB-122 original links are undated, read-only ft and psi values even in metric view', () => {
  const link =
    '#first=Ada&last=Lake&email=a%40example.org&id=A123&sweep=Sam&alt=4858&gas=32&depth=45&time=25&start=3000&turn=1500&res=500&pool=20&hdg=-10&units=metric&night=1&pro=1';
  const e = O.original(link);
  assert.equal(e.system, 'SI');
  assert.deepEqual(e.profile.depth, ['45', 'ft']);
  assert.deepEqual(e.profile.duration, ['25', 'min']);
  assert.equal(e.date, undefined);
  assert.equal(e.pro, undefined);
  assert.equal(e.night, true);
  assert.match(O.describe(e), /No date/);
  assert.doesNotMatch(O.describe(e), /example.org|undefined|Invalid Date/);
  assert.throws(() => O.encode(e));
  assert.throws(() => O.decode(link));
  for (const bad of [
    link + '&depth=12',
    link + '&',
    link.replace('last=', '%6cast='),
    link + '&invite=x',
    link.replace('500&pool', '9999&pool'),
    link.replace('hdg=-10', 'hdg=46'),
    link.replace('A123', '%00'),
    link.replace('Sam', '%3Cb%3E'),
    link.replace('time=25', 'time='),
    link.replace('&sweep=Sam', ''),
    link.slice(0, -1),
  ])
    assert.throws(() => O.original(bad));
});
