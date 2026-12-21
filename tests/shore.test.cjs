// JB-021, JB-025, JB-030, JB-032, JB-144, JB-155, JB-205.
// Independent observations, model controls and regressions for the shoreline.
const assert = require('node:assert/strict');
const test = require('node:test');
const T = (global.THREE = require('../vendor/three.min.js'));
const site = require('../src/site.js');
const { advanceSwimmer } = require('../src/lens.js');
for (const file of [
  'grid',
  'terrain',
  'basin',
  'geography',
  'ledges',
  'shore',
  'habitat',
  'scenery',
  'lake',
  'wreck',
]) {
  require('../src/' + file + '.js');
}
const grid = readJuniperTerrain(JuniperGrid, site.wreck);
const geo = JuniperGeography;
const ledges = createLedges(T, grid, new T.MeshBasicMaterial({ side: T.DoubleSide }));

test('JB-025 JB-144 neither arm of the V can bridge the open water', () => {
  // Boat and shore views both show an open draw. The first reconstruction
  // produced ledges nearly 59 ft long from the far bank over the channel.
  const pos = ledges.mesh.geometry.attributes.position;
  let over = 0,
    banks = 0;
  for (let i = 0; i < pos.count; i++) {
    const p = new T.Vector3().fromBufferAttribute(pos, i);
    assert.ok(p.toArray().every(Number.isFinite));
    if (p.x >= -90) continue;
    banks++;
    const next = new T.Vector3().fromBufferAttribute(pos, i % 3 === 2 ? i - 2 : i + 1);
    over = Math.max(over, p.distanceTo(next));
  }
  assert.ok(banks > 0);
  assert.ok(over < 16, 'A bank step crosses ' + over.toFixed(2) + ' ft');
  for (const [x, z] of [
    [-180, -50],
    [-190, -55],
    [-195, -65],
    [-201, -70],
  ]) {
    assert.equal(ledges.top(x, z), -Infinity, 'Open water at ' + [x, z]);
  }
});

test('JB-021 JB-025 JB-030 December comparison leaves the survey and approach fixed', () => {
  const reference = geo.landmarks(grid, site, site.level.reference);
  assert.equal(site.level.reference, 4857.83);
  assert.deepEqual(site.wreck, { x: -2.5, z: 37.5 });
  for (const [level, x, z] of [
    [4845, -165.578, -36.242],
    [4861.07, -210.578, -94.901],
    [4870, -215.578, -116.658],
    [4857.83, -210.578, -82.061],
  ]) {
    const marks = geo.landmarks(grid, site, level);
    assert.ok(Math.hypot(marks.inlet.x - x, marks.inlet.z - z) < 0.02);
    for (const key of ['parking', 'bluff', 'wreck']) assert.deepEqual(marks[key], reference[key]);
  }
  // Display-triangle regression controls, in world feet. No implied field precision.
  assert.ok(Math.abs(grid.surface(-3, -24) - 61.371) < 0.01);
  assert.equal((70 - grid.surface(-3, -24)).toFixed(1), '8.6');
});

test('JB-032 JB-205 the waterline view faces the actual split from over the illustrated pickup', () => {
  const ray = new T.Raycaster();
  // The independent photo-to-grid transform puts geographic north about
  // 0.4545 degrees west of grid north. At the face this is nearly half a foot.
  const sight = (dx, y) => {
    ray.set(new T.Vector3(-2.5 + dx, y, 37.5), new T.Vector3(-0.007933, 0, -1).normalize());
    return ray.intersectObject(ledges.mesh, false)[0]?.distance;
  };
  for (const y of [62.25, 63.2, 65, 66.2, 67.8, 69.6]) {
    const mid = sight(0, y);
    assert.ok(Number.isFinite(mid) && mid > sight(-1.5, y) && mid > sight(1.5, y), 'Recess at ' + y);
  }
  for (const level of [4845, 4857.83, 4861.07, 4870]) {
    const [eye, aim] = geo.closeView('wreck', geo.landmarks(grid, site, level), grid, level - 4800);
    assert.deepEqual([eye[0], eye[2]], [-2.5, 37.5]);
    assert.ok(Math.abs(eye[1] - (level - 4800) - 1.4) < 1e-6);
    assert.ok(Math.abs(Math.atan2(aim[0] - eye[0], eye[2] - aim[2]) + 0.007933) < 0.00001);
  }
});

test('JB-030 JB-032 registered parking, stops and rails leave both path starts open', () => {
  const scene = new T.Scene();
  const basin = readJuniperBasin(JuniperBasin, grid);
  const drive = createShore(scene, grid, geo, basin);
  const stops = scene.getObjectByName('Wheel stops'),
    fence = scene.getObjectByName('Timber rails');
  assert.equal(stops.count, 12);
  assert.equal(drive.vehicles.length, 5);
  assert.ok(fence.count > 20);
  const matrix = new T.Matrix4();
  for (let i = 0; i < stops.count; i++) {
    stops.getMatrixAt(i, matrix);
    const { x, y, z } = new T.Vector3().setFromMatrixPosition(matrix);
    const left = geo.bays[i][1],
      right = geo.bays[i + 1][1];
    assert.ok(x > left.x && x < right.x);
    assert.ok(Math.abs(z - (left.z + right.z) / 2) < 1.2);
    assert.ok(Math.abs(y - basin.surface(x, z) - 0.46) < 0.16);
  }
  // Independent world-space controls from the aerial. Sample the whole
  // length of each timber to catch a horizontal rail across a path.
  for (let i = 0; i < fence.count; i++) {
    fence.getMatrixAt(i, matrix);
    for (let k = 0; k <= 20; k++) {
      const { x, z } = new T.Vector3(k / 20 - 0.5, 0, 0).applyMatrix4(matrix);
      for (const [u, d] of [
        [-363.36, -340.94],
        [-430.66, -334.68],
      ]) {
        assert.ok(Math.hypot(u - x, d - z) > 4);
      }
    }
  }
});

test('JB-032 JB-144 the bare fork is right of the draw and clear of high water', () => {
  const { fork, treesLayerGroup, cliff } = createScenery(new T.Scene(), grid, geo);
  assert.ok(fork && fork.parent === treesLayerGroup);
  const m = new T.Matrix4();
  fork.getMatrixAt(0, m);
  const root = new T.Vector3().setFromMatrixPosition(m);
  assert.ok(root.y > 70 && root.y - grid.surface(root.x, root.z) < 3);
  const marks = geo.landmarks(grid, site, 4861.07);
  const [eye, aim] = geo.closeView('inlet', marks, grid, 61.07).map((p) => new T.Vector3(...p));
  const camera = new T.PerspectiveCamera(44, 1, 0.16, 4800);
  camera.position.copy(eye);
  camera.lookAt(aim);
  camera.updateMatrixWorld();
  const draw = new T.Vector3(marks.inlet.x, 61.07, marks.inlet.z).project(camera);
  const tree = root.clone().project(camera);
  assert.ok(tree.x > draw.x && tree.x < 1 && tree.y > draw.y);
  assert.equal(cliff.children.length, 3);
  for (const person of cliff.children) {
    const { x, y, z } = person.position;
    const feet = y - 0.5 * person.scale.y;
    assert.ok(Math.abs(feet - grid.surface(x, z)) < 0.01);
    assert.ok(feet + 0.05 >= ledges.top(x, z));
  }
});

test('JB-025 JB-030 JB-144 the moving head of the V stays in the phone frame, including Low', () => {
  // Low previously projected to +1.26 in clip space, outside the right edge.
  const camera = new T.PerspectiveCamera(44, 320 / 466, 0.16, 4800);
  camera.zoom = 0.9 * camera.aspect;
  camera.updateProjectionMatrix();
  for (let step = 0; step <= 2500; step++) {
    const level = 4845 + step / 100;
    const marks = geo.landmarks(grid, site, level);
    const [eye, aim] = geo.closeView('inlet', marks, grid, level - 4800);
    assert.ok(
      eye[1] > Math.max(grid.surface(eye[0], eye[2]), ledges.top(eye[0], eye[2])) + 1.3,
      'Eye in bank at ' + level,
    );
    camera.position.set(...eye);
    camera.lookAt(...aim);
    camera.updateMatrixWorld();
    const p = new T.Vector3(marks.inlet.x, level - 4800, marks.inlet.z).project(camera);
    assert.ok(
      Math.abs(p.x) < 0.78 && Math.abs(p.y) < 0.5 && Math.abs(p.z) < 1,
      'V at ' + level + ' projects to ' + p.toArray(),
    );
  }
});

test('JB-025 JB-032 underwater wall is solid and stationary through pool and light changes', () => {
  const scene = new T.Scene();
  const lake = createLake(T, scene, grid, site, readJuniperBasin(JuniperBasin, grid));
  const rock = createLedges(T, grid, lake.rockMaterial);
  const { mesh } = rock;
  lake.uniforms.contours.value = 1;
  assert.equal(scene.getObjectByName('Reservoir bed').material.uniforms.contours.value, 1);
  assert.equal(mesh.material.uniforms.contours.value, 0, 'Illustrated relief cannot carry survey contours');
  const positions = mesh.geometry.attributes.position.array;
  assert.deepEqual(positions, ledges.mesh.geometry.attributes.position.array);
  const saved = positions.slice();
  const depths = mesh.material.uniforms.rockShade.value.image.data;
  let lit = 0;
  for (let i = 0; i < depths.length; i += 4) if (depths[i]) lit++;
  assert.ok(lit > 1000);
  const marks = geo.landmarks(grid, site, 4861.07);
  const [eye, aim] = geo.closeView('wall', marks, grid, 61.07).map((p) => new T.Vector3(...p));
  const ray = new T.Raycaster(eye, aim.sub(eye).normalize());
  const hit = ray.intersectObject(mesh, false)[0].point;
  assert.ok(hit.y < 45 && hit.y > 30);
  assert.ok(hit.y > grid.surface(hit.x, hit.z));
  for (const pool of [4845, 4861.07, 4870, 4857.83]) {
    lake.pool(pool);
    for (const mode of [0, 1, 2]) {
      lake.light(mode, true, true, false);
      assert.equal(mesh.material.uniforms.water.value, pool - 4800);
      assert.equal(scene.getObjectByName('Reservoir surface').visible, mode !== 2);
      assert.deepEqual(positions, saved);
    }
  }
});

test('JB-155 camera clearance agrees with independent rays over lips, open water and the free swim route', () => {
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0));
  let solid = 0;
  for (const [x, z] of [
    [-2.95, -19.2],
    [-54, 3.1],
    [-46, 12.6],
    [-209, -106],
    [-175, 6],
    [-40, 32],
  ]) {
    for (let j = -4; j <= 4; j++) {
      const u = x + j * 0.51;
      ray.ray.origin.set(u, 85, z);
      const hit = ray.intersectObject(ledges.mesh, false)[0];
      const roof = ledges.top(u, z);
      if (hit) {
        solid++;
        assert.ok(Math.abs(hit.point.y - roof) < 0.0001);
      } else assert.equal(roof, -Infinity);
    }
  }
  assert.ok(solid >= 12);
  for (const level of [4845, 4857.83, 4861.07, 4870]) {
    const marks = geo.landmarks(grid, site, level);
    for (const place of ['inlet', 'wreck', 'parking', 'wall', 'bluff']) {
      const [[x, y, z]] = geo.closeView(place, marks, grid, level - 4800);
      assert.ok(y > Math.max(grid.surface(x, z), ledges.top(x, z)) + 1.3, place);
    }
    for (let k = 0; k <= 500; k++) {
      const [x, y, z] = site.position(k / 500, level);
      assert.ok(y > ledges.top(x, z) + 1.4, 'Displayed route at ' + [level, k]);
    }
  }
});

test('JB-155 JB-163 a surfaced swimmer stops before a dry overhang and can still descend', () => {
  const wreck = buildWreck(T, { uniforms: {}, lamp: '' }, grid.surface, site.wreck);
  wreck.updateMatrixWorld();
  const heading = new T.Vector3(0, 0, -1);
  for (const dt of [1 / 30, 0.12]) {
    for (const x of [-54, -50, -47, -40, -2.5]) {
      const eye = new T.Vector3(x, 71.4, 25);
      const step = (forward, lift) =>
        advanceSwimmer(eye, heading, forward * 9 * dt, lift * 5 * dt, grid, 70, wreck, ledges.top);
      for (let i = 0; i < 220; i++) step(1, 0);
      assert.ok(eye.z < 24 && eye.y === 71.4, 'Swim toward the shelf at the surface');
      const stop = eye.z;
      for (let i = 0; i < 100; i++) step(0, -1);
      assert.ok(eye.y < 70 && eye.z === stop, 'Unable to descend at ' + [x, stop, eye.y]);
      for (let i = 0; i < 100; i++) step(0, 1);
      step(-1, 0);
      assert.ok(eye.y === 71.4 && eye.z > stop, 'Back out at the surface');
    }
  }
});

test('JB-155 JB-163 from the East wall a guest can surface, steer toward the point and descend again', () => {
  // Keep the same hold durations at 30 fps and at the slow-frame limit.
  const wreck = buildWreck(T, { uniforms: {}, lamp: '' }, grid.surface, site.wreck);
  wreck.updateMatrixWorld();
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0));
  for (const surface of [45, 57.83, 61.07, 70])
    for (const step of [1 / 30, 0.12]) {
      const eye = new T.Vector3(-111, 32, 14.5);
      const direction = new T.Vector3(9, -1, -1.2).normalize();
      const frames = (count, forward, vertical) => {
        const seconds = count / 30;
        for (let time = 0; time < seconds - 1e-8; time += step) {
          const dt = Math.min(step, seconds - time);
          advanceSwimmer(
            eye,
            direction,
            forward * 9 * dt,
            vertical * 5 * dt,
            grid,
            surface,
            wreck,
            ledges.top,
          );
        }
      };
      frames(255, 0, 1);
      frames(206, 1, 1);
      direction.applyAxisAngle(new T.Vector3(0, 1, 0), (29 * 1.49) / 30);
      frames(60, 1, 1);
      assert.ok(eye.y > surface && eye.x > -70);
      ray.ray.origin.set(eye.x, 85, eye.z);
      const hit = ray.intersectObject(ledges.mesh, false)[0];
      assert.ok(!hit || hit.point.y < surface, 'The swimmer crossed dry rock');
      frames(100, 0, -1);
      assert.ok(eye.y < surface, 'Still above water at ' + [surface, ...eye.toArray()]);
    }
});
