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
require('../src/grid.js');
require('../src/terrain.js');
require('../src/wreck.js');
const terrain = readJuniperTerrain(JuniperGrid, Site.wreck);
test('V21 V25 survey edition, origin, interpolation and invalid inputs', () => {
  const { x0, z0, x1, z1, survey, surface } = terrain;
  assert.equal(x0, -400.5776082612574);
  assert.equal(z0, -277.38507535366807);
  assert.equal(x1 - x0, 720);
  assert.equal(z1 - z0, 540);
  const bytes = Buffer.from(JuniperGrid.heights, 'base64');
  assert.equal(
    require('node:crypto').createHash('sha256').update(bytes).digest('hex'),
    'f3f12446b94e61b988ca3df4d4dd5c3044ba4a135b5053d4988b08cd60f818f7',
  );
  for (let row = 0; row < 109; row++)
    for (let col = 0; col < 145; col++) {
      const x = x0 + 5 * col,
        z = z0 + 5 * row;
      const expected = bytes.readInt16LE((row * 145 + col) * 2) / 100;
      assert.ok(Math.abs(surface(x, z, false) - expected) < 1e-6);
      if (Math.hypot(x - Site.wreck.x, z - Site.wreck.z) > 21)
        assert.ok(Math.abs(surface(x, z) - expected) < 1e-6);
    }
  assert.equal(survey(x0 + 2.5, z0), (survey(x0, z0) + survey(x0 + 5, z0)) / 2);
  assert.ok(Math.abs(surface(Site.wreck.x, Site.wreck.z) - surface(Site.wreck.x, Site.wreck.z, false)) > 1);
  for (const patch of [
    { nx: 0 },
    { x: x0 + 0.2 },
    { z: z0 + 0.2 },
    { z: NaN },
    { heights: '' },
    { heights: 'A' + JuniperGrid.heights.slice(1) },
  ])
    assert.throws(() => readJuniperTerrain({ ...JuniperGrid, ...patch }, Site.wreck));
});
test('V09 V10 V25 sample camera above the floor and outside the reconstructed wreck', () => {
  const { min, max, reference, origin } = Site.level;
  for (const pool of [min, reference, max]) {
    assert.deepEqual(Site.position(0, pool), Site.position(1, pool));
    for (let i = 0; i <= 1000; i++) {
      const [x, y, z] = Site.position(i / 1000, pool);
      assert.ok(pool - origin - y > 3 && Math.hypot(x - Site.wreck.x, z - Site.wreck.z) > 14, 'camera ' + i);
      for (let a = -5; a <= 5; a++)
        for (let b = -5; b <= 5; b++) {
          assert.ok(y - terrain.surface(x + a, z + b) > 3, 'floor at ' + i);
          assert.ok(y - terrain.surface(x + a, z + b, false) > 3, 'survey at ' + i);
        }
    }
  }
});
test('V21 V25 visual model contact and sensitivity, independent of the reported dive depth', () => {
  const T = require('../vendor/three.min.js');
  const model = buildWreck(T, { uniforms: {}, lamp: '' }, terrain.surface, Site.wreck);
  model.updateMatrixWorld(true);
  const mesh = model.children[0],
    vertices = mesh.geometry.getAttribute('position');
  let gap = Infinity,
    high = -Infinity;
  for (let i = 0; i < vertices.count; i++) {
    const { x, y, z } = new T.Vector3().fromBufferAttribute(vertices, i).applyMatrix4(mesh.matrixWorld);
    gap = Math.min(gap, y - terrain.surface(x, z));
    high = Math.max(high, y);
    assert.ok(Math.hypot(x - Site.wreck.x, z - Site.wreck.z) < 14);
  }
  assert.ok(gap >= 0 && gap < 0.1);
  const depth = Site.level.reference - Site.level.origin - high;
  console.log('Visual mesh only. Minimum vertex gap', gap, 'ft, top below reference', depth, 'ft');
  assert.ok(Math.abs(depth - 42.524) < 0.01, 'reassess model if changing the pose');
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
