// Optional scene. Inputs are visual preferences, a normalized cursor and model coordinates.
// Never read a form value here. Losing WebGL leaves the rest of the page intact.
function createScene(container, pins, flags, pause, lost, reduced) {
  'use strict';
  const V = THREE.Vector3,
    v = (...p) => new V(...p),
    color = (n) => new THREE.Color(n);
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(44, 1, 0.08, 550);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  container.append(renderer.domElement);
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.minDistance = 4;
  controls.maxDistance = 180;
  controls.maxPolarAngle = Math.PI * 0.51;
  let flight = null,
    first = false,
    t = 0,
    focusIndex = -1,
    night = false,
    waterMode = 0,
    alive = true;
  controls.addEventListener('start', () => {
    pause();
    flight = null;
  });
  scene.background = color(0x509eac);
  scene.fog = new THREE.FogExp2(0x86c5c2, 0.004);
  const ambient = new THREE.HemisphereLight(0xfff9e7, 0x99b8c6, 1.3);
  const sun = new THREE.DirectionalLight(0xffefd0, 1.15);
  sun.position.set(-30, 60, 26);
  const torch = new THREE.SpotLight(0xfbffe2, 0, 55, 0.47, 0.62, 1);
  scene.add(sun, ambient, torch, torch.target);
  const siteGroup = new THREE.Group(),
    treesLayerGroup = new THREE.Group(),
    boats = new THREE.Group(),
    animals = new THREE.Group();
  scene.add(siteGroup, treesLayerGroup, boats, animals);
  let roadCarGroup, roadCurveRef, boat1Group, jetSkiGroup, wavingGrassMeshes;
  const getCalibratedTopoY = Site.floorAt;
  // Site objects retained from the original diorama, in its local coordinate system.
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
      const by = getCalibratedTopoY(b[0], b[1]),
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
      const gy = getCalibratedTopoY(ct[0], ct[1]),
        tree = new THREE.Group();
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
      const gy = getCalibratedTopoY(x, z);
      if (gy < 2.25) continue;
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
      const gy = getCalibratedTopoY(gx, gz);
      if (gy < 1.6) continue;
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
    const lotGroup = new THREE.Group(),
      plateauY = 4.52;
    const asphaltMat = new THREE.MeshLambertMaterial({ color: 0x2b2d42 }),
      stripeMat = new THREE.MeshBasicMaterial({ color: 0xf8f9fa }),
      yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xe9b659 });
    const roadPts = [
      [-6, -48],
      [-7, -41],
      [-9, -35.5],
      [-13, -32.2],
      [-18, -31.5],
      [-26, -31.5],
      [-34, -32.5],
      [-44, -34.2],
      [-58, -36.5],
    ];
    const roadVecs = [];
    for (let i = 0; i < roadPts.length - 1; i++) {
      const p1 = roadPts[i],
        p2 = roadPts[i + 1],
        dx = p2[0] - p1[0],
        dz = p2[1] - p1[1],
        len = Math.hypot(dx, dz),
        midX = (p1[0] + p2[0]) / 2,
        midZ = (p1[1] + p2[1]) / 2,
        gy = getCalibratedTopoY(midX, midZ);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, len + 0.6), asphaltMat);
      seg.position.set(midX, gy + 0.05, midZ);
      seg.rotation.y = Math.atan2(dx, dz);
      lotGroup.add(seg);
      const centerLine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, len * 0.65), yellowLineMat);
      centerLine.position.set(midX, gy + 0.06, midZ);
      centerLine.rotation.y = Math.atan2(dx, dz);
      lotGroup.add(centerLine);
    }
    roadPts.forEach((pt) =>
      roadVecs.push(new THREE.Vector3(pt[0], getCalibratedTopoY(pt[0], pt[1]) + 0.12, pt[1])),
    );
    roadCurveRef = new THREE.CatmullRomCurve3(roadVecs);

    const pulloutApron = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.11, 4.8), asphaltMat);
    pulloutApron.position.set(-22, plateauY + 0.04, -27.4);
    lotGroup.add(pulloutApron);
    for (let sx = -28.5; sx <= -15.5; sx += 3.2) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 4.2), stripeMat);
      stripe.position.set(sx, plateauY + 0.05, -27.2);
      lotGroup.add(stripe);
    }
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
      car.position.set(cfg.x, plateauY + 0.06, -27.2);
      lotGroup.add(car);
    });
    roadCarGroup = createVehicleMesh(0xe9b659, false);
    siteGroup.add(roadCarGroup);
    siteGroup.add(lotGroup);
  }

  function buildSunkenTruckAndFoldedTrailer() {
    const tx = 14,
      tz = 15,
      groundY = getCalibratedTopoY(tx, tz);
    const wreckGroup = new THREE.Group();
    wreckGroup.position.set(tx, groundY + 0.15, tz);
    wreckGroup.rotation.y = -0.35;
    wreckGroup.scale.set(1.35, 1.35, 1.35);
    const bodyMat = new THREE.MeshPhongMaterial({ color: 0xbb5128, emissive: 0x05192d, shininess: 50 }),
      cabRoofMat = new THREE.MeshPhongMaterial({ color: 0x6f3c25, shininess: 35 }),
      chassisMat = new THREE.MeshPhongMaterial({ color: 0x5c3a21, shininess: 25 }),
      steelMat = new THREE.MeshPhongMaterial({ color: 0xe2eafc, shininess: 85 }),
      tireMat = new THREE.MeshLambertMaterial({ color: 0x141414 }),
      woodDeckMat = new THREE.MeshLambertMaterial({ color: 0xd4a373 }),
      hazardMat = new THREE.MeshBasicMaterial({ color: 0xe9b659 });
    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.25, 2.5), cabRoofMat);
    cabRoof.position.set(-0.6, 0.15, 0);
    wreckGroup.add(cabRoof);
    [
      [-1.6, 1.1],
      [-1.6, -1.1],
      [-0.5, 1.1],
      [-0.5, -1.1],
      [0.5, 1.1],
      [0.5, -1.1],
    ].forEach((p) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.1, 0.18), bodyMat);
      pillar.position.set(p[0], 0.7, p[1]);
      wreckGroup.add(pillar);
    });
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 2.45), bodyMat);
    hood.position.set(-2.4, 1.45, 0);
    wreckGroup.add(hood);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.85, 2.2), steelMat);
    grille.position.set(-3.46, 1.45, 0);
    const bumperF = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 2.65), steelMat);
    bumperF.position.set(-3.55, 1.95, 0);
    wreckGroup.add(grille, bumperF);
    const cabLower = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.1, 2.5), bodyMat);
    cabLower.position.set(-0.4, 1.45, 0);
    wreckGroup.add(cabLower);
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.3, 2.5), bodyMat);
    bedFloor.position.set(2.2, 1.85, 0);
    const bedWallL = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.05, 0.22), bodyMat);
    bedWallL.position.set(2.2, 1.45, 1.15);
    const bedWallR = bedWallL.clone();
    bedWallR.position.set(2.2, 1.45, -1.15);
    const tailgate = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.05, 2.5), bodyMat);
    tailgate.position.set(3.65, 1.45, 0);
    const bumperR = bumperF.clone();
    bumperR.position.set(3.8, 1.95, 0);
    wreckGroup.add(bedFloor, bedWallL, bedWallR, tailgate, bumperR);
    [-0.75, 0.75].forEach((fz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.24, 0.22), chassisMat);
      rail.position.set(0.1, 2.12, fz);
      wreckGroup.add(rail);
    });
    [-2.2, 2.3].forEach((ax) => {
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.9, 12), chassisMat);
      axle.rotation.x = Math.PI / 2;
      axle.position.set(ax, 2.35, 0);
      const diff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), chassisMat);
      diff.position.set(ax, 2.35, 0);
      wreckGroup.add(axle, diff);
    });
    const driveShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.5, 10), steelMat);
    driveShaft.rotation.z = Math.PI / 2;
    driveShaft.position.set(0.05, 2.3, 0);
    wreckGroup.add(driveShaft);
    [
      [-2.2, 2.55, 1.38],
      [-2.2, 2.55, -1.38],
      [2.3, 2.55, 1.38],
      [2.3, 2.55, -1.38],
    ].forEach((w) => {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.52, 20), tireMat);
      tire.rotation.x = Math.PI / 2;
      tire.position.set(w[0], w[1], w[2]);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.55, 14), steelMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(w[0], w[1], w[2]);
      wreckGroup.add(tire, rim);
    });
    const trailerGroup = new THREE.Group();
    trailerGroup.position.set(0.4, 3.25, 0);
    trailerGroup.rotation.z = -0.18;
    const tFrameL = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 0.18), chassisMat);
    tFrameL.position.set(0, 0, 1.45);
    const tFrameR = tFrameL.clone();
    tFrameR.position.set(0, 0, -1.45);
    const tFrameF = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 3.08), chassisMat);
    tFrameF.position.set(-3.35, 0, 0);
    const tFrameB = tFrameF.clone();
    tFrameB.position.set(3.35, 0, 0);
    trailerGroup.add(tFrameL, tFrameR, tFrameF, tFrameB);
    for (let pz = -1.2; pz <= 1.2; pz += 0.34) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.14, 0.26), woodDeckMat);
      plank.position.set(0, 0.05, pz);
      trailerGroup.add(plank);
    }
    const tongueL = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 0.16), chassisMat);
    tongueL.position.set(4.1, -0.75, 0.45);
    tongueL.rotation.z = 0.72;
    tongueL.rotation.y = 0.25;
    const tongueR = tongueL.clone();
    tongueR.position.set(4.1, -0.75, -0.45);
    tongueR.rotation.y = -0.25;
    trailerGroup.add(tongueL, tongueR);
    [-0.95, 0.95].forEach((rz) => {
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.55), hazardMat);
      ramp.position.set(-3.6, 0.35, rz);
      ramp.rotation.z = 0.4;
      trailerGroup.add(ramp);
    });
    [-0.4, 0.9].forEach((tax) => {
      const tAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.3, 10), steelMat);
      tAxle.rotation.x = Math.PI / 2;
      tAxle.position.set(tax, 0.55, 0);
      trailerGroup.add(tAxle);
      [-1.6, 1.6].forEach((tzOff) => {
        const tTire = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.38, 18), tireMat);
        tTire.rotation.x = Math.PI / 2;
        tTire.position.set(tax, 0.65, tzOff);
        const tRim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.41, 12), steelMat);
        tRim.rotation.x = Math.PI / 2;
        tRim.position.set(tax, 0.65, tzOff);
        trailerGroup.add(tTire, tRim);
      });
    });
    wreckGroup.add(trailerGroup);
    siteGroup.add(wreckGroup);
  }

  const terrain = new THREE.PlaneGeometry(146, 126, 164, 142);
  terrain.rotateX(-Math.PI / 2);
  const pos = terrain.attributes.position,
    cols = [];
  const palette = [
    [-20, 0x093c55],
    [-13, 0x0a6573],
    [-8, 0x198d91],
    [-4, 0x39b3ad],
    [-0.4, 0x90dac1],
    [0, 0xfde1a0],
    [0.7, 0xeabb79],
    [2.8, 0xcd8857],
    [3.6, 0xe3ac62],
    [4.5, 0xb0ab63],
    [6, 0x819556],
  ];
  // Keep close detail at the cove. Stretch only the distant rows out to the horizon.
  function border(value, extent) {
    const distance = Math.max(0, Math.abs(value) - extent);
    return value + Math.sign(value) * distance * distance * 0.32;
  }
  for (let i = 0; i < pos.count; i++) {
    pos.setX(i, border(pos.getX(i), 54));
    pos.setZ(i, border(pos.getZ(i), 46));
    const x = pos.getX(i),
      z = pos.getZ(i),
      y = Site.floorAt(x, z);
    pos.setY(i, y);
    const j = Math.max(
      1,
      palette.findIndex((p) => p[0] >= y),
    );
    const [a, c] = palette[j - 1],
      [b, d] = palette[j];
    const tone = color(c).lerp(color(d), Math.min(1, (y - a) / (b - a)));
    tone.multiplyScalar(0.98 + 0.046 * Math.sin(x * z) + 0.04 * Math.sin(2 * x + z));
    cols.push(tone.r, tone.g, tone.b);
  }
  terrain.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  terrain.computeVertexNormals();
  const land = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const elapsed = { value: 0 },
    contours = { value: 1 },
    glow = { value: 1 };
  land.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { elapsed, contours, glow });
    s.vertexShader =
      'varying vec3 p;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\np=position;');
    s.fragmentShader =
      'varying vec3 p;uniform float elapsed,contours,glow;\n' +
      s.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
      #include <dithering_fragment>
      if(p.y<0.0){
        float stripe=abs(fract(-p.y*.59+.5)-.5);
        float band=1.0-smoothstep(.0,max(fwidth(p.y)*.68,.024),stripe);
        float waves=sin(p.x*1.4+sin(p.z*1.2+elapsed*.45))+cos(p.z*1.6+sin(p.x+elapsed*.63));
        gl_FragColor.rgb += glow*vec3(.07,.115,.11)*pow(max(0.0,1.0-abs(waves)),4.0)*smoothstep(-14.,0.,p.y);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.64,.94,.85),band*contours*.35*smoothstep(-19.,-14.,p.y));
      } else {
        gl_FragColor.rgb *= 1.0-.075*abs(sin(4.0*p.y+.3*sin(p.x)*cos(p.z)));
      }
    `,
      );
  };
  siteGroup.add(new THREE.Mesh(terrain, land));
  const waterMat = new THREE.MeshPhongMaterial({
    color: 0x40bccc,
    transparent: true,
    opacity: 0.15,
    shininess: 60,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const sheet = new THREE.PlaneGeometry(305, 280, 82, 78);
  sheet.rotateX(-Math.PI / 2);
  const waterMesh = new THREE.Mesh(sheet, waterMat);
  scene.add(waterMesh);
  buildDryLandJunipersAndWavingGrass();
  buildCleanParkingLotAndExtendedRoad();
  buildSunkenTruckAndFoldedTrailer();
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
    const y = Site.floorAt(x, z);
    if (y < 2.67 || (x < -5 && z < -24 && z > -38) || (Math.abs(x + 6) < 4 && z < -32)) continue;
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
  const path = new THREE.Group(),
    pair = new THREE.Group();
  scene.add(path, pair);
  // Each mark samples the same path as the profile and viewpoint.
  const dashes = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.091, 0.091, 1, 7),
    new THREE.MeshBasicMaterial(),
    96,
  );
  path.add(dashes);
  for (let i = 0; i < 96; i++) {
    const a = v(...Site.position(i / 96)),
      b = v(...Site.position((i + 0.62) / 96));
    tmp.scale.set(1, a.distanceTo(b), 1);
    tmp.quaternion.setFromUnitVectors(v(0, 1, 0), b.clone().sub(a).normalize());
    tmp.position.lerpVectors(a, b, 0.5);
    tmp.updateMatrix();
    dashes.setMatrixAt(i, tmp.matrix);
    dashes.setColorAt(i, color(i < 53 ? 0xffdf75 : 0xd2ffed));
  }
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.09, 8, 40),
    new THREE.MeshBasicMaterial({ color: 0xff8147 }),
  );
  ring.rotation.x = Math.PI / 2;
  scene.add(ring);
  function swimmer(accent) {
    const diver = new THREE.Group();
    oval(diver, 0x132833, 0, 0, 0, 0.29, 0.22, 0.58);
    oval(diver, 0x112932, 0, 0.08, 0.56, 0.19, 0.19, 0.2);
    oval(diver, 0x71e0d2, 0, 0.1, 0.71, 0.18, 0.105, 0.08);
    oval(diver, accent, 0, 0.24, -0.03, 0.185, 0.16, 0.51);
    for (const side of [-1, 1]) {
      oval(diver, 0x112932, side * 0.265, -0.04, 0.19, 0.089, 0.09, 0.4).rotation.y = side * 0.12;
      oval(diver, 0x162e36, side * 0.15, 0, -0.65, 0.125, 0.115, 0.43);
      oval(diver, accent, side * 0.19, 0.06, -1.14, 0.14, 0.046, 0.32);
    }
    pair.add(diver);
    return diver;
  }
  const lead = swimmer(0xfbb631),
    buddy = swimmer(0xe34f24);
  function layers() {
    redraw = true;
    treesLayerGroup.visible = flags.trees;
    boats.visible = flags.boats;
    animals.visible = flags.animals;
    pair.visible = flags.buddies;
    path.visible = flags.route && !first && focusIndex < 0;
    ring.visible = !first && flags.route;
    lead.visible = !first;
    contours.value = flags.contours ? (night ? 0.35 : 1) : 0;
    glow.value = night ? 0 : 1;
    pins[0].parentNode.hidden = !flags.labels || first;
  }
  function tint() {
    const murky = waterMode === 1;
    const bg = night ? 0x041426 : murky ? 0x496e60 : 0x358697;
    scene.fog.color.setHex(bg);
    scene.background.setHex(bg);
    scene.fog.density = first ? (murky ? 0.115 : 0.026) : 0.003;
    waterMat.opacity = murky ? 0.7 : 0.12;
    waterMat.color.setHex(night ? 0x102d4e : murky ? 0x507968 : 0x4bd2da);
    waterMesh.visible = waterMode !== 2;
    ambient.intensity = night ? 0.19 : 0.59;
    sun.intensity = night ? 0.095 : 0.66;
    torch.intensity = night ? 3 : 0;
    torch.distance = first ? 40 : 140;
    layers();
  }
  function fly(target, offset, instant = false) {
    redraw = true;
    const dest = target.clone().add(offset);
    if (instant || reduced) {
      flight = null;
      camera.position.copy(dest);
      controls.target.copy(target);
      controls.update();
    } else
      flight = {
        from: camera.position.clone(),
        to: dest,
        start: controls.target.clone(),
        end: target,
        time: performance.now(),
      };
  }
  function overview(instant = false) {
    focusIndex = -1;
    layers();
    const ratio = Math.max(0.44, camera.aspect);
    // Leave the route above the floating profile on shorter desktop displays.
    const desktop = innerWidth > 800;
    const height = container.clientHeight || 800;
    const reserved = desktop ? document.getElementById('player').offsetHeight + 36 : 0;
    const dist = Math.max(86, 70 / ratio, desktop ? (65 * height) / Math.max(250, height - reserved) : 0);
    const shift = desktop ? 6 + Math.max(0, 760 - height) * 0.008 : -5;
    fly(v(-2, -3, shift), v(-0.19, 0.78, 0.59).normalize().multiplyScalar(dist), instant);
  }
  function focus(i, instant = false) {
    focusIndex = i;
    layers();
    const [, , , x, z] = Site.stops[i];
    const y = i === 4 ? -8.7 : i === 3 ? -5 : Site.floorAt(x, z);
    const offset = [
      [5, 14, 17],
      [4, 10, 15],
      [-9, 14, 16],
      [3, 3, 9],
      [6, 6, 17],
      [-8, 10, 17],
    ][i];
    fly(
      v(x, y - (innerWidth <= 800 ? 0 : 1.05), z),
      v(...offset).multiplyScalar(Math.max(1, 1 / camera.aspect)),
      instant,
    );
  }
  function seek(next) {
    redraw = true;
    t = next;
    const point = v(...Site.position(t));
    const forward = v(...Site.position(Math.min(1, t + 0.019)))
      .sub(v(...Site.position(Math.max(0, t - 0.019))))
      .normalize();

    pair.position.copy(point);
    pair.lookAt(point.clone().add(forward));
    ring.position.copy(point);
    buddy.position.set(-1.05, -0.12, 1.22);
    if (first) {
      camera.position.copy(point);
      const look = point.clone().addScaledVector(forward, 6);
      const weight =
        THREE.MathUtils.smoothstep(t, 0.32, 0.47) * (1 - THREE.MathUtils.smoothstep(t, 0.6, 0.7));
      look.lerp(v(14, -8.8, 15), weight);
      camera.lookAt(look);
      controls.target.copy(look);
    }
  }
  function resize() {
    redraw = true;
    const w = container.clientWidth,
      h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (!first) {
      if (focusIndex < 0) overview(true);
      else focus(focusIndex, true);
    }
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  const spots = pins.map((pin, i) => {
    const [, , , x, z] = Site.stops[i];
    return v(x, i === 4 ? -6 : i === 3 ? -3 : Site.floorAt(x, z) + 1, z);
  });
  function labelPoints() {
    if (first || !flags.labels) return;
    const w = container.clientWidth,
      h = container.clientHeight;
    const order = [0, 1, 4, 2, 3],
      placed = [];
    const bottom = h - (innerWidth > 800 ? 161 : 22);
    for (const i of order) {
      const p = spots[i].clone().project(camera);
      const x = Math.round(((p.x + 1) * w) / 2),
        y = Math.round(((1 - p.y) * h) / 2) - 15;
      const b = pins[i];
      const half = w < 540 ? 38 : 57;
      b.hidden =
        focusIndex >= 0 ||
        Math.abs(p.z) > 1 ||
        x < half ||
        x > w - half ||
        y < (innerWidth > 800 ? 88 : 80) ||
        y > bottom ||
        (x > w - (innerWidth > 800 ? 115 : 76) && y < 195) ||
        placed.some(([a, b]) => Math.abs(a - x) < half * 2 && Math.abs(b - y) < 49);
      if (!b.hidden) {
        placed.push([x, y]);
        b.style.left = x + 'px';
        b.style.top = y + 'px';
      }
    }
  }
  let redraw = true,
    previous = -100;
  controls.addEventListener('change', () => (redraw = true));
  function frame(now) {
    if (!alive) return;
    requestAnimationFrame(frame);
    if (!container.clientWidth || document.hidden) return;
    if (
      !redraw &&
      !flight &&
      (!flags.motion || now - previous < 40 || document.querySelector('dialog[open]'))
    )
      return;
    previous = now;
    redraw = false;
    const time = flags.motion ? now / 1000 : 0;
    elapsed.value = time;
    if (flight) {
      const f = THREE.MathUtils.smoothstep(now - flight.time, 0, 700);
      controls.target.lerpVectors(flight.start, flight.end, f);
      camera.position.lerpVectors(flight.from, flight.to, f);
      if (f === 1) flight = null;
    }
    if (!first) controls.update();
    if (night) {
      torch.position.copy(camera.position);
      torch.target.position.copy(controls.target);
    }
    const w = sheet.attributes.position;
    for (let i = 0; i < w.count; i++)
      w.setY(i, 0.058 * Math.sin(0.8 * w.getX(i) + time) + 0.06 * Math.cos(w.getZ(i) * 0.4 - time * 0.8));
    w.needsUpdate = true;
    const carT = (time * 0.033 + 0.36) % 1;
    roadCarGroup.position.copy(roadCurveRef.getPointAt(carT));
    roadCarGroup.lookAt(roadCarGroup.position.clone().add(roadCurveRef.getTangentAt(carT)));
    boat1Group.position.x = -52 + ((time * 2 + 22) % 104);
    boat1Group.position.y = 0.12 * Math.sin(time * 2);
    jetSkiGroup.position.x = 52 - ((time * 3 + 19) % 104);
    jetSkiGroup.rotation.y = Math.PI;
    school.forEach((fish, i) => {
      const phase = time * 0.45 + i;
      fish.position.set(
        2 + Math.sin(phase) * 2.2 + i * 0.65,
        -5 + Math.sin(phase * 1.1),
        6 + i * 0.84 + Math.cos(phase) * 1.4,
      );
      fish.rotation.y = phase;
      fish.rotation.z = Math.sin(phase * 1.1) * 0.16;
    });
    renderer.render(scene, camera);
    labelPoints();
  }
  renderer.domElement.addEventListener(
    'webglcontextlost',
    () => {
      alive = false;
      observer.disconnect();
      controls.dispose();
      lost();
    },
    { once: true },
  );
  tint();
  seek(0);
  overview(true);
  requestAnimationFrame(frame);
  return {
    seek,
    focus,
    overview,
    layers,
    lighting(on) {
      night = on;
      tint();
    },
    water(mode) {
      waterMode = mode;
      tint();
    },
    perspective(on) {
      first = on;
      flight = null;
      controls.enabled = !first;
      camera.fov = first ? 78 : 44;
      camera.updateProjectionMatrix();
      if (first) seek(t);
      tint();
    },
    zoom(factor) {
      if (first) return;
      flight = null;
      redraw = true;
      camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);
      controls.update();
    },
  };
}
