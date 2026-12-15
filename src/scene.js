// Optional scene. Inputs are visual preferences, a normalized cursor and model coordinates.
// Never read a form value here. Losing WebGL leaves the rest of the page intact.
globalThis.createScene = function createScene(container, pins, flags, pause, lost, reduced) {
  'use strict';
  const grid = readJuniperTerrain(JuniperGrid, Site.wreck);
  const V = THREE.Vector3,
    v = (...p) => new V(...p),
    color = (n) => new THREE.Color(n);
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(44, 1, 0.16, 2300);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  container.append(renderer.domElement);
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.minDistance = 4;
  controls.maxDistance = 1270;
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

  const lake = createLake(THREE, scene, grid, Site);
  const wreck = buildWreck(THREE, lake, grid.surface, Site.wreck);
  scene.add(wreck);
  const scenery = createScenery(scene, grid);
  const { treesLayerGroup, boats, animals } = scenery;
  let pool = Site.level.reference;
  const tmp = new THREE.Object3D();
  const sample = (t) => Site.position(t, pool);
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
  const path = new THREE.Group(),
    pair = new THREE.Group();
  scene.add(path, pair);
  // Each mark samples the same path as the profile and viewpoint.
  const dashes = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.42, 0.42, 1, 7),
    new THREE.MeshBasicMaterial(),
    96,
  );
  path.add(dashes);
  function trace() {
    for (let i = 0; i < 96; i++) {
      const a = v(...sample(i / 96)),
        b = v(...sample((i + 0.62) / 96));
      tmp.scale.set(1, a.distanceTo(b), 1);
      tmp.quaternion.setFromUnitVectors(v(0, 1, 0), b.clone().sub(a).normalize());
      tmp.position.lerpVectors(a, b, 0.5);
      tmp.updateMatrix();
      dashes.setMatrixAt(i, tmp.matrix);
      dashes.setColorAt(i, color(i < 53 ? 0xffdf75 : 0xd2ffed));
    }
    dashes.instanceMatrix.needsUpdate = true;
  }
  trace();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.31, 8, 40),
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
    diver.scale.setScalar(3);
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
    lake.uniforms.contours.value = flags.contours ? (night ? 0.35 : 1) : 0;
    wreck.visible = flags.wreck;
    lake.reconstruction(flags.wreck);
    lake.light(waterMode, night, first, focusIndex === 4 || focusIndex === 3);
    pins[0].parentNode.hidden = !flags.labels || first;
  }
  function tint() {
    const murky = waterMode === 1;
    const bg = night ? 0x041426 : murky ? 0x496e60 : 0x358697;
    scene.fog.color.setHex(bg);
    scene.background.setHex(bg);
    scene.fog.density = first ? (murky ? 0.061 : 0.009) : 0.0009;
    ambient.intensity = night ? 0.19 : 0.59;
    sun.intensity = night ? 0.095 : 0.66;
    torch.intensity = night ? 3 : 0;
    torch.distance = first ? 80 : 650;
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
    const floating = getComputedStyle(document.getElementById('player')).position === 'absolute';
    const height = container.clientHeight || 800;
    const reserved = floating ? document.getElementById('player').offsetHeight + 36 : 0;
    const dist = Math.max(312, 344 / ratio, (290 * height) / Math.max(160, height - reserved));
    fly(
      v(container.clientWidth < 480 ? -68 : -96, 40, floating ? 22 : -10),
      v(-0.12, 0.86, 0.57).normalize().multiplyScalar(dist),
      instant,
    );
  }
  function focus(i, instant = false) {
    focusIndex = i;
    layers();
    const [, , , x, z] = Site.stops[i];
    const y = i === 4 ? 10 : i === 3 ? 29 : grid.surface(x, z);
    const offset = [
      [27, 58, 89],
      [25, 54, 89],
      [-46, 38, 78],
      [9, 11, 40],
      [32, 7, 21],
      [-40, 41, 80],
    ][i];
    const floating = getComputedStyle(document.getElementById('player')).position === 'absolute';
    const delta = v(...offset).multiplyScalar(Math.max(1, 0.94 / camera.aspect));
    if (floating && i === 4) delta.multiplyScalar(1.14);
    fly(v(x, y - (floating ? 0.12 * delta.length() : 0), z), delta, instant);
  }
  function seek(next) {
    redraw = true;
    t = next;
    const point = v(...sample(t));
    const forward = v(...sample(Math.min(1, t + 0.019)))
      .sub(v(...sample(Math.max(0, t - 0.019))))
      .normalize();

    pair.position.copy(point);
    pair.lookAt(point.clone().add(forward));
    ring.position.copy(point);
    buddy.position.set(-3.1, -0.45, 3.6);
    if (first) {
      camera.position.copy(point);
      const look = point.clone().addScaledVector(forward, 18);
      const weight =
        THREE.MathUtils.smoothstep(t, 0.32, 0.47) * (1 - THREE.MathUtils.smoothstep(t, 0.6, 0.7));
      look.lerp(v(Site.wreck.x, 10, Site.wreck.z), weight);
      camera.lookAt(look);
      controls.target.copy(look);
    }
  }
  // Keep the optical center above a floating player while the diver looks at the wreck.
  function frameView() {
    const w = container.clientWidth,
      h = container.clientHeight;
    const player = document.getElementById('player');
    camera.clearViewOffset();
    if (first && w && h && getComputedStyle(player).position === 'absolute') {
      camera.setViewOffset(w, h, 0, player.offsetHeight / 2, w, h);
    }
  }
  function resize() {
    redraw = true;
    const w = container.clientWidth,
      h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    frameView();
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
    return v(x, i === 4 ? 15 : i === 3 ? 32 : grid.surface(x, z) + 3, z);
  });
  function labelPoints() {
    if (first || !flags.labels) return;
    const w = container.clientWidth,
      h = container.clientHeight;
    // Measure labels and tools after layout. A fixed width breaks with larger
    // text and on short screens where desktop pins share a phone-sized map.
    const bounds = container.getBoundingClientRect();
    const occupied = Array.from(
      container.parentElement.querySelectorAll('.controls > button, #pool-badge, #options'),
    )
      .concat(document.getElementById('player'))
      .map((node) => node.getBoundingClientRect())
      .filter((b) => b.width && b.height);
    const sizes = pins.map((pin) => [pin.offsetWidth, pin.offsetHeight]);
    for (const i of [4, 1, 0, 2, 3]) {
      const p = spots[i].clone().project(camera);
      const x = Math.round(((p.x + 1) * w) / 2),
        y = Math.round(((1 - p.y) * h) / 2) - 15;
      const [width, height] = sizes[i];
      const left = bounds.left + x - width / 2,
        right = left + width;
      const top = bounds.top + y - height,
        bottom = bounds.top + y + 21;
      const hidden =
        focusIndex >= 0 ||
        (i === 4 && !flags.wreck) ||
        Math.abs(p.z) > 1 ||
        left < bounds.left + 3 ||
        right > bounds.right - 3 ||
        top < bounds.top ||
        bottom > bounds.bottom ||
        occupied.some(
          (b) => left < b.right + 5 && right > b.left - 5 && top < b.bottom + 5 && bottom > b.top - 5,
        );
      const pin = pins[i];
      pin.style.visibility = hidden ? 'hidden' : 'visible';
      if (!hidden) {
        occupied.push({ left, right, top, bottom });
        pin.style.left = x + 'px';
        pin.style.top = y + 'px';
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
    const project = redraw || !!flight;
    redraw = false;
    const time = flags.motion ? now / 1000 : 0;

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
    camera.getWorldDirection(lake.uniforms.beam.value);
    scenery.update(time, pool - Site.level.origin);
    renderer.render(scene, camera);
    if (project) labelPoints();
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
    level(value) {
      if (!Number.isFinite(value) || value < Site.level.min || value > Site.level.max) return;
      pool = value;
      lake.pool(pool);
      trace();
      seek(t);
    },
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
      frameView();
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
};
