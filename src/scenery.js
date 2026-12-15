// Original miniature props use four feet per local unit. Transform once at
// each root and use the inverse mapping for all contact with the DEM.
globalThis.createScenery = function createScenery(scene, grid) {
  const v = (...p) => new THREE.Vector3(...p),
    color = (n) => new THREE.Color(n);
  const siteGroup = new THREE.Group(),
    treesLayerGroup = new THREE.Group(),
    boats = new THREE.Group(),
    animals = new THREE.Group();
  scene.add(siteGroup, treesLayerGroup, boats, animals);
  let roadCarGroup, boat1Group, jetSkiGroup, wavingGrassMeshes;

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
  function buildDryLandJunipersAndWavingGrass() {
    wavingGrassMeshes = [];
    const vegContainer = new THREE.Group(),
      trunkMat = new THREE.MeshLambertMaterial({ color: 0x674833 }),
      juniperMat = new THREE.MeshPhongMaterial({ color: 0x335d43, shininess: 15 }),
      cottonwoodMat = new THREE.MeshPhongMaterial({ color: 0x527946, shininess: 20 }),
      grassMat = new THREE.MeshLambertMaterial({ color: 0x9c8b4b });
    [
      [-10, -24, 1.4],
      [-8, -23, 1.2],
      [-11, -26, 1.1],
    ].forEach((ct) => {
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
    for (let i = 0; i < 75; i++) {
      const x = -52 + ((i * 37) % 100),
        z = -44 + ((i * 23) % 52);
      if (x > -58 && x < -4 && z > -46 && z < -22) continue;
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
    for (let g = 0; g < 150; g++) {
      const gx = -54 + ((g * 19) % 106),
        gz = -45 + ((g * 29) % 54);
      if (gx > -58 && gx < -4 && gz > -46 && gz < -22) continue;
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

  function buildCleanParkingLotAndExtendedRoad() {
    const lotGroup = new THREE.Group();
    const asphaltMat = new THREE.MeshLambertMaterial({ color: 0x494853 }),
      stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8f9fa }),
      yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xe9b659 });
    // Drape narrow strips on the same triangles as the terrain.
    function strip(x, z, width, length, material, lift) {
      const g = new THREE.PlaneGeometry(width, length, Math.ceil(width * 2), Math.ceil(length * 2));
      g.rotateX(-Math.PI / 2);
      g.translate(x, 0, z);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)) + lift);
      g.computeVertexNormals();
      lotGroup.add(new THREE.Mesh(g, material));
    }
    strip(-13, -31.5, 104, 3.65, asphaltMat, 0.11);
    for (let i = -63; i < 39; i += 5) strip(i, -31.5, 2.7, 0.12, yellowLineMat, 0.14);
    strip(-22, -27.4, 15.5, 4.8, asphaltMat, 0.11);
    for (let sx = -28.5; sx <= -15.5; sx += 3.2) strip(sx, -27.2, 0.15, 4.2, stripeMat, 0.14);
    const tireMat = new THREE.MeshLambertMaterial({ color: 0x111111 }),
      glassMat = new THREE.MeshPhongMaterial({ color: 0x1d3557, shininess: 90 });
    const createVehicleMesh = (col, isDiveTruck = false) => {
      const car = new THREE.Group(),
        paintMat = new THREE.MeshPhongMaterial({ color: col, shininess: 65 });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 3.6), paintMat);
      chassis.position.y = 0.45;
      car.add(chassis);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, isDiveTruck ? 1.8 : 2.1), paintMat);
      cabin.position.set(0, 0.92, isDiveTruck ? -0.35 : -0.1);
      car.add(cabin);
      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.42, 1.9), glassMat);
      wind.position.set(0, 0.92, isDiveTruck ? -0.35 : -0.1);
      car.add(wind);
      [
        [-0.85, -1.1],
        [0.85, -1.1],
        [-0.85, 1.1],
        [0.85, 1.1],
      ].forEach((w) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 14), tireMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(w[0], 0.28, w[1]);
        car.add(wheel);
      });
      return car;
    };
    [
      { x: -26.8, col: 0xf8f9fa, isDiveTruck: false },
      { x: -23.6, col: 0xe55232, isDiveTruck: true },
      { x: -20.4, col: 0xe2eafc, isDiveTruck: false },
      { x: -17.2, col: 0x706f59, isDiveTruck: false },
    ].forEach((cfg) => {
      const car = createVehicleMesh(cfg.col, cfg.isDiveTruck);
      car.position.set(cfg.x, ground(cfg.x, -27.2) + 0.12, -27.2);
      lotGroup.add(car);
    });
    roadCarGroup = createVehicleMesh(0xe9b659, false);
    siteGroup.add(roadCarGroup);
    siteGroup.add(lotGroup);
  }

  buildDryLandJunipersAndWavingGrass();
  buildCleanParkingLotAndExtendedRoad();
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
    const x = 46 * Math.sin(i * 91.844),
      z = -21 + 32 * Math.sin(i * 3.975);
    const y = ground(x, z);
    if (y < 17.7 || (x < -5 && z < -24 && z > -38) || (Math.abs(x + 6) < 4 && z < -32)) continue;
    const r = 0.35 + Math.abs(Math.cos(i * 61.13)) * 0.82;
    tmp.position.set(x, y + r * 0.5, z);
    tmp.scale.set(r, r * 0.84, r);
    tmp.rotation.set(0.3, i, 0.4);
    tmp.updateMatrix();
    plants.setMatrixAt(count, tmp.matrix);
    plants.setColorAt(count, color([0x355a39, 0x627b43, 0x7b883f, 0x284b3f][i % 4]));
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
    const x = -62 + ((time * 3 + 29) % 98);
    roadCarGroup.position.set(x, ground(x, -31.5) + 0.12, -31.5);
    roadCarGroup.rotation.y = Math.PI / 2;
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
