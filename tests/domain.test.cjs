const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const O = require('../src/outing.js');
const Site = require('../src/site.js');
const sample = {
  code: 'BADA55',
  date: '2027-05-15',
  issued: '2027-05-02T09:10:11.888Z',
  host: 'Example guest leader',
  message: 'Meet in place A',
  meet: 'A',
  goal: O.goals[1],
  status: 'Invitation',
  system: 'SI',
  profile: { altitude: ['0', 'm'], depth: ['14.2', 'm'] },
};
test('V01 V02 V05 dated, bounded and explicit fields only', () => {
  const edition = { ...sample, message: 'Cañon · 🐟', notes: 'Never sent', email: 'unshared', profile: {} };
  const got = O.decode(O.encode(edition));
  assert.deepEqual(got, O.edition(edition));
  assert.equal(got.notes, undefined);
  assert.equal(got.email, undefined);
  assert.match(O.describe(got), /BADA55.*UTC/);
  assert.doesNotMatch(O.describe(got), /Depth limit/);
});
test('V03 cancellation purges both narrative and numerical instructions', () => {
  const e = O.decode(O.encode({ ...sample, status: 'Canceled' }));
  assert.equal(e.host, sample.host);
  assert.equal(e.message, '');
  assert.equal(e.meet, '');
  assert.deepEqual(e.profile, {});
  assert.doesNotMatch(O.describe(e), /Meet in place A|Objective|Proposed/);
});
test('V12 conversions retain entered metric, original precision and zero', () => {
  const p = O.decode(O.encode(sample)).profile;
  assert.deepEqual(p, sample.profile);
  assert.ok(Math.abs(Number(O.display(p.depth, 'ft')) - 46.5879265) < 0.00001);
  assert.equal(O.display(p.altitude, 'ft'), '0');
  assert.equal(O.display(p.depth, 'm'), '14.2');
  assert.ok(Math.abs(Number(O.display(['1000', 'psi'], 'bar')) - 68.947573) < 0.00001);
  const q = { start: ['200.000001', 'bar'], turn: ['200', 'bar'], reserve: ['199.999999', 'bar'] };
  assert.equal(O.issue(q), '');
  const numbers = O.rows(q, 'US').map((s) => Number(s.split(' ')[2]));
  assert.ok(numbers[0] > numbers[1] && numbers[1] > numbers[2]);
  assert.match(O.rows(q, 'US')[0], /200.000001 bar/);
});
test('V13 unsupported, truncated, contradictory and incomplete inputs fail as a whole', () => {
  for (const hash of [
    '#depth=65&gas=32',
    '#jb2=ABC',
    '#jb1=Z',
    '#jb1=' + 'x'.repeat(2601),
    O.encode(sample).slice(0, -1),
  ])
    assert.throws(() => O.decode(hash));
  for (const p of [
    { '': ['10', 'ft'] },
    { bogus: ['10', 'm'] },
    { depth: ['1.1.', 'm'] },
    { depth: ['0', 'ft'] },
    { depth: ['4', 'min'] },
    { depth: ['1', 'ft', 'extra'] },
    { oxygen: ['101', '%'] },
    { reserve: ['3000', 'psi'], start: ['100', 'bar'] },
  ]) {
    assert.ok(O.issue(p));
    assert.throws(() => O.encode({ ...sample, profile: p }));
  }
  for (const patch of [
    { code: 'a' },
    { date: '2027-02-29' },
    { issued: 'bad' },
    { status: 'Final' },
    { profile: null },
    { host: 'A'.repeat(41) },
    { message: 'a\nb' },
  ]) {
    assert.throws(() => O.encode({ ...sample, ...patch }));
  }
  const raw =
    '#jb1=' + Buffer.from(JSON.stringify({ ...sample, private: 'unexpected' })).toString('base64url');
  assert.throws(() => O.decode(raw));
});
test('V09 V10 rehearsal cursor stays under the illustrative surface and clear of model floor and wreck', () => {
  assert.deepEqual(Site.position(0), Site.position(1));
  for (let i = 0; i <= 1000; i++) {
    const [x, y, z] = Site.position(i / 1000);
    assert.ok(y < 0 && Math.hypot(x - 14, z - 15) > 7.9);
    for (const a of [-1.2, 0, 1.2])
      for (const b of [-1.2, 0, 1.2]) assert.ok(y - Site.floorAt(x + a, z + b) > 1.5, 'check cursor ' + i);
  }
});
test('V17 static assets and scripts are local and parse independently', () => {
  const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const html = read('index.html');
  for (const [, file] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (!file.startsWith('https:')) assert.ok(read(file));
  }
  for (const file of [
    'src/app.js',
    'src/scene.js',
    'src/site.js',
    'src/outing.js',
    'vendor/icons.js',
    'vendor/OrbitControls.js',
    'vendor/three.min.js',
  ])
    new vm.Script(read(file));
  assert.doesNotMatch(html, /<script src="https:|Safe Rec Profile|within NDL|INSTA-FAIL|ready to dive/i);
  const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
});
