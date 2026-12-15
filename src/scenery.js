// Original miniature props use four feet per local unit. Transform once at
// each root and use the inverse mapping for all contact with the DEM.
globalThis.createScenery = function createScenery(scene, grid, geography) {
  const v = (...p) => new THREE.Vector3(...p),
    color = (n) => new THREE.Color(n);
  const siteGroup = new THREE.Group(),
    treesLayerGroup = new THREE.Group(),
    boats = new THREE.Group(),
    animals = new THREE.Group();
  scene.add(siteGroup, treesLayerGroup, boats, animals);
  let boat1Group, jetSkiGroup, wavingGrassMeshes;

  const ground = (x, z) => grid.surface(4 * x - 90, 4 * z - 20) / 4;
  for (const group of [siteGroup, treesLayerGroup, boats, animals]) {
    group.scale.setScalar(4);
    group.position.set(-90, 0, -20);
  }
  function buildBoatsAndBoulders() {
    boat1Group = new THREE.Group();
    const hullMat = new THREE.MeshPhongMaterial({ color: 0xf8f9fa, shininess: 70 }),
      gunwaleMat = new THREE.MeshPhongMaterial({ color: 0x1d3557 }),
      motorMat = new THREE.MeshPhongMaterial({ color: 0x111827, shininess: 90 }),
      glassMat = new THREE.MeshPhongMaterial({ color: 0x90e0ef, transparent: true, opacity: 0.65 });
    const mainHull = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.9, 2.2), hullMat);
    mainHull.position.y = 0.35;
    const bowCone = new THREE.Mesh(new THREE.ConeGeometry(1.55, 2.6, 4), hullMat);
    bowCone.rotation.z = -Math.PI / 2;
    bowCone.rotation.x = Math.PI / 4;
    bowCone.position.set(3.8, 0.42, 0);
    const gunwale = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.22, 2.35), gunwaleMat);
    gunwale.position.y = 0.82;
    const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 1.1), hullMat);
    consoleBox.position.set(0.4, 1.1, 0);
    const windScreen = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.65, 1.05), glassMat);
    windScreen.position.set(0.6, 1.75, 0);
    const tTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 2.0), gunwaleMat);
    tTop.position.set(0.2, 2.45, 0);
    const outboard = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.1, 0.55), motorMat);
    outboard.position.set(-2.85, 0.65, 0);
    const wake1 = new THREE.Mesh(
      new THREE.ConeGeometry(2.4, 8.5, 3),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32, wireframe: true }),
    );
    wake1.rotation.z = Math.PI / 2;
    wake1.position.set(-6.8, 0.05, 0);
    boat1Group.add(mainHull, bowCone, gunwale, consoleBox, windScreen, tTop, outboard, wake1);
    boat1Group.position.set(0, 0, 34);
    boats.add(boat1Group);

    jetSkiGroup = new THREE.Group();
    const skiMat = new THREE.MeshPhongMaterial({ color: 0xe55232, shininess: 85 }),
      seatMat = new THREE.MeshLambertMaterial({ color: 0x111827 });
    const skiHull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 1.05), skiMat);
    skiHull.position.y = 0.22;
    const skiNose = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.3, 4), skiMat);
    skiNose.rotation.z = -Math.PI / 2;
    skiNose.rotation.x = Math.PI / 4;
    skiNose.position.set(1.85, 0.25, 0);
    const skiSeat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 0.6), seatMat);
    skiSeat.position.set(-0.2, 0.6, 0);
    const handlebars = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8), seatMat);
    handlebars.rotation.x = Math.PI / 2;
    handlebars.position.set(0.65, 0.95, 0);
    const rider = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.18, 0.85, 8),
      new THREE.MeshLambertMaterial({ color: 0xe9b659 }),
    );
    rider.position.set(-0.1, 1.05, 0);
    rider.rotation.z = -0.25;
    const skiWake = new THREE.Mesh(
      new THREE.ConeGeometry(1.4, 5.5, 3),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, wireframe: true }),
    );
    skiWake.rotation.z = Math.PI / 2;
    skiWake.position.set(-4.0, 0.05, 0);
    jetSkiGroup.add(skiHull, skiNose, skiSeat, handlebars, rider, skiWake);
    jetSkiGroup.position.set(0, 0, 40);
    boats.add(jetSkiGroup);
    const boulderGroup = new THREE.Group(),
      rockMat1 = new THREE.MeshLambertMaterial({ color: 0x706f59 }),
      rockMat2 = new THREE.MeshLambertMaterial({ color: 0x477875 });
    [
      [-8, -10, 0.9],
      [-6, -7, 1.4],
      [-3, -4, 0.8],
      [0, 0, 1.7],
      [3, 3, 1.1],
      [6, 8, 2.1],
      [9, 11, 1.5],
      [11, 13, 1.9],
      [16, 13, 1.3],
      [18, 10, 2.2],
      [-14, -2, 1.8],
      [-15, 4, 2.3],
      [4, 15, 1.6],
      [10, 18, 2.0],
      [18, 18, 1.4],
    ].forEach((b, idx) => {
      b[0] *= 0.48;
      b[1] = b[1] * 0.45 + 8;
      b[2] *= 0.6;
      const by = ground(b[0], b[1]),
        rock = new THREE.Mesh(new THREE.DodecahedronGeometry(b[2], 1), idx % 2 === 0 ? rockMat1 : rockMat2);
      rock.scale.set(1.2, 0.72, 1.0);
      rock.rotation.set(idx * 0.4, idx * 0.9, 0);
      rock.position.set(b[0], by + b[2] * 0.35, b[1]);
      boulderGroup.add(rock);
    });
    siteGroup.add(boulderGroup);
  }
  // Irregular low brush, concentrated around the visible central headland.
  let seed = 7701;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  function scrubSpot() {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random());
    const [cx, cz, w, h] = [
      [-281, -235, 55, 44],
      [-140, -210, 62, 35],
      [-18, -202, 67, 39],
      [-194, -181, 46, 41],
      [-73, -165, 47, 29],
      [-390, -104, 35, 36],
      [-514, -181, 33, 67],
    ][Math.floor(random() * 7)];
    return [(cx + w * radius * Math.cos(angle) + 90) / 4, (cz + h * radius * Math.sin(angle) + 20) / 4];
  }
  function buildDryLandJunipersAndWavingGrass() {
    wavingGrassMeshes = [];
    const vegContainer = new THREE.Group(),
      trunkMat = new THREE.MeshLambertMaterial({ color: 0x674833 }),
      juniperMat = new THREE.MeshPhongMaterial({ color: 0x335d43, shininess: 15 }),
      cottonwoodMat = new THREE.MeshPhongMaterial({ color: 0x527946, shininess: 20 }),
      grassMat = new THREE.MeshLambertMaterial({ color: 0x9c8b4b });
    geography.trees.forEach(({ x, z }, i) => {
      const ct = [(x + 90) / 4, (z + 20) / 4, 0.65 + (i % 5) * 0.12];
      const gy = ground(ct[0], ct[1]),
        tree = new THREE.Group();
      if (gy < 17.7) return;
      tree.position.set(ct[0], gy, ct[1]);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.35, 1.6, 8), trunkMat);
      trunk.position.y = 0.8;
      const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5 * ct[2], 1), cottonwoodMat);
      canopy1.position.set(0, 2.2, 0);
      const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 * ct[2], 1), cottonwoodMat);
      canopy2.position.set(0.8, 1.9, 0.5);
      tree.add(trunk, canopy1, canopy2);
      vegContainer.add(tree);
    });
    for (let i = 0; i < 28; i++) {
      const [x, z] = scrubSpot();
      const gy = ground(x, z);
      if (gy < 17.7) continue;
      const jTree = new THREE.Group();
      jTree.position.set(x, gy, z);
      const scale = 0.65 + (i % 4) * 0.22,
        stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12 * scale, 0.22 * scale, 0.8 * scale, 6),
          trunkMat,
        );
      stem.position.y = 0.4 * scale;
      const bush1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 * scale, 1), juniperMat);
      bush1.scale.y = 0.82;
      bush1.position.y = 0.95 * scale;
      const bush2 = new THREE.Mesh(new THREE.ConeGeometry(0.85 * scale, 1.4 * scale, 7), juniperMat);
      bush2.position.set(0.25 * scale, 1.35 * scale, 0);
      jTree.add(stem, bush1, bush2);
      vegContainer.add(jTree);
    }
    for (let g = 0; g < 85; g++) {
      const [gx, gz] = scrubSpot();
      const gy = ground(gx, gz);
      if (gy < 17.7) continue;
      const tuft = new THREE.Group();
      tuft.position.set(gx, gy, gz);
      for (let b = 0; b < 4; b++) {
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.85 + (b % 2) * 0.25, 4), grassMat);
        blade.position.set((b - 1.5) * 0.14, 0.4, (b % 2) * 0.12);
        blade.rotation.z = (b - 1.5) * 0.22;
        tuft.add(blade);
      }
      tuft.userData = { phase: g * 0.35 };
      vegContainer.add(tuft);
      wavingGrassMeshes.push(tuft);
    }
    treesLayerGroup.add(vegContainer);
  }

  buildDryLandJunipersAndWavingGrass();

  buildBoatsAndBoulders();
  function solid(parent, geo, tint, x, y, z) {
    const obj = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: tint }));
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function oval(parent, c, x, y, z, w, h, d) {
    const obj = solid(parent, new THREE.SphereGeometry(1, 12, 8), c, x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  // Deterministic scrub and small contact shadows give the bluff scale.
  const plants = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1, 0),
    new THREE.MeshLambertMaterial(),
    600,
  );
  const shade = new THREE.InstancedMesh(
    new THREE.CircleGeometry(1, 10),
    new THREE.MeshBasicMaterial({ color: 0x3a3921, transparent: true, opacity: 0.26 }),
    600,
  );
  let count = 0;
  const tmp = new THREE.Object3D();
  for (let i = 1; i <= 600; i++) {
    const [x, z] = scrubSpot();
    const y = ground(x, z);
    if (y < 17.7) continue;
    const r = 0.15 + random() * 0.54;
    tmp.position.set(x, y + r * 0.5, z);
    tmp.scale.set(r, r * 0.84, r);
    tmp.rotation.set(0.3, i, 0.4);
    tmp.updateMatrix();
    plants.setMatrixAt(count, tmp.matrix);
    plants.setColorAt(count, color([0x687037, 0x828044, 0x9e903f, 0x5b6b42][i % 4]));
    tmp.position.set(x + 0.39 * r, y + 0.12, z - 0.45 * r);
    tmp.scale.set(r * 1.35, r, 1);
    tmp.rotation.set(-Math.PI / 2, 0, -0.5);
    tmp.updateMatrix();
    shade.setMatrixAt(count++, tmp.matrix);
  }
  plants.count = shade.count = count;
  treesLayerGroup.add(plants, shade);
  const school = [];
  for (let i = 0; i < 12; i++) {
    const fish = new THREE.Group();
    oval(fish, i === 0 ? 0x58737d : 0xa5a950, 0, 0, 0, 1, 0.32, 0.23);
    const fin = solid(fish, new THREE.ConeGeometry(0.4, 0.65, 3), 0x718044, -1, 0, 0);
    fin.rotation.z = -Math.PI / 2;
    for (const side of [-1, 1]) {
      oval(fish, 0x111d20, 0.63, 0.09, side * 0.16, 0.065, 0.065, 0.065);
      if (!i) {
        const line = new THREE.BufferGeometry().setFromPoints([
          v(0.8, 0, side * 0.12),
          v(1.3, -0.12, side * 0.45),
          v(1.4, -0.44, side * 0.58),
        ]);
        fish.add(new THREE.Line(line, new THREE.LineBasicMaterial({ color: 0xebd3aa })));
      }
    }
    fish.scale.setScalar(i === 0 ? 1.15 : 0.42);
    school.push(fish);
    animals.add(fish);
  }

  function update(time, pool) {
    boats.position.y = pool;
    boat1Group.position.x = -52 + ((time * 2 + 22) % 104);
    boat1Group.position.y = 0.12 * Math.sin(time * 2);
    jetSkiGroup.position.x = 52 - ((time * 3 + 19) % 104);
    jetSkiGroup.rotation.y = Math.PI;
    school.forEach((fish, i) => {
      const phase = time * 0.45 + i;
      fish.position.set(
        Math.sin(phase) * 1.5 + i * 0.55,
        7.4 + Math.sin(phase * 1.1),
        13.5 + i * 0.68 + Math.cos(phase) * 0.8,
      );
      fish.rotation.y = phase;
      fish.rotation.z = Math.sin(phase * 1.1) * 0.16;
    });
  }
  return { treesLayerGroup, boats, animals, update };
};
