const test = require('node:test');
const assert = require('node:assert/strict');
const O = require('../src/outing');
const I = require('../src/itinerary');

// JB-012, JB-112. Compare the decimal text, including gaps smaller than a Number ULP.
function decimal(text) {
  const [whole, fraction = ''] = text.match(/[0-9.]+/)[0].split('.');
  return BigInt(whole + fraction.padEnd(20, '0'));
}
for (const [system, turn, reserve] of [
  ['US', ['86.538326','bar'], ['1255.132303','psi']],
  ['SI', ['1023.686346','psi'], ['70.580689','bar']],
]) test('JB-112 distinct mixed pressures in ' + system, () => {
  const profile = {start:['3000','psi'], turn, reserve};
  assert.equal(O.issue(profile), '');
  const labels = O.guestValues(profile, system);
  const details = O.describe({date:'2027-06-18', time:'10:00', goal:'East wall', profile, system});
  const value = key => decimal(details.split(key + ' · ')[1]);
  assert.ok(value('Turn') > value('Reserve'), details);
  assert.ok(decimal(labels.turn) > decimal(labels.reserve), JSON.stringify(labels));
  assert.ok(O.issue({...profile, turn:reserve, reserve:turn}));
});

test('JB-110 JB-112 converted timed maximum and adjacent stages agree', () => {
  const swim = [...I.sample.slice(0,7), 13411199, 13411200, 13411198];
  const guest = O.guestValues({depth:['44','ft']}, 'SI', swim);
  assert.equal(guest.depth, '≈ 13.4112 m');
  const schedule = I.schedule(swim, 'SI', undefined, {maximum: guest.depth, format: O.guestNumber});
  assert.deepEqual(schedule.map(s => s.depth), [
    '', '13.411199 m', guest.depth, guest.depth, '13.411199 m',
    '13.411198 m for 3 min', '13.411198 m', '',
  ]);
  assert.equal(O.guestValues({depth:['44','ft']}, 'SI').depth, '≈ 13 m');
});
