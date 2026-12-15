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
  // The expanded surface uses 32-bit indices. WebGL 1 also needs
  // derivatives for the contours and instancing for vegetation and the swim.
  if (!renderer.capabilities.isWebGL2) {
    const required = ['OES_element_index_uint', 'OES_standard_derivatives', 'ANGLE_instanced_arrays'];
    const missing = required.find((name) => !renderer.extensions.has(name));
    if (missing) {
      renderer.dispose();
      throw Error('Missing WebGL extension ' + missing);
    }
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  container.append(renderer.domElement);
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.minDistance = 4;
  controls.maxDistance = 1900;
  controls.maxPolarAngle = Math.PI * 0.51;
  let flight = null,
    first = false,
    following = false,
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
  const geo = JuniperGeography;
  const drive = createShore(scene, grid, geo);
  const scenery = createScenery(scene, grid, geo);
  const { treesLayerGroup, boats, animals } = scenery;
  let pool = Site.level.reference;
  let marks = geo.landmarks(grid, Site, pool);
  const needle = document.getElementById('needle');
  const facing = v();
  let overhead = false;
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
    new THREE.CylinderGeometry(1, 1, 1, 7),
    new THREE.MeshBasicMaterial({ fog: false }),
    96,
  );
  dashes.setColorAt(0, color(0xffffff));
  path.add(dashes);
  // Use longer, wider marks when the full cove fits on a phone. Only
  // the illustration changes. Each endpoint still comes from the swim.
  function trace() {
    const compact = container.clientWidth < 540 || container.clientHeight < 420;
    const radius = compact ? 1.8 : 1.05;
    const count = (dashes.count = compact ? 48 : 96);
    for (let i = 0; i < count; i++) {
      const a = v(...sample(i / count)),
        b = v(...sample((i + 0.67) / count));
      tmp.scale.set(radius, a.distanceTo(b), radius);
      tmp.quaternion.setFromUnitVectors(v(0, 1, 0), b.clone().sub(a).normalize());
      tmp.position.lerpVectors(a, b, 0.5);
      tmp.updateMatrix();
      dashes.setMatrixAt(i, tmp.matrix);
      dashes.setColorAt(i, color(i / count < 0.55 ? 0xffcb45 : 0xf0fff8));
    }
    dashes.instanceMatrix.needsUpdate = true;
    dashes.instanceColor.needsUpdate = true;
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
  let crew, savedMap;
  try {
    crew = globalThis.createSwimPair?.(THREE);
    if (crew) scene.add(crew.root);
  } catch {
    crew = null;
    console.warn('Using the plain buddy pair.');
  }
  function layers() {
    redraw = true;
    treesLayerGroup.visible = flags.trees;
    boats.visible = flags.boats;
    animals.visible = flags.animals;
    // Keep the paused route cursor and divers from masking the illustration.
    const inspecting = flags.reading && !first && focusIndex >= 0;
    const characters = !!crew && flags.characters;
    pair.visible = flags.buddies && !inspecting && !characters;
    if (crew) {
      crew.root.visible = characters && (following || flags.buddies) && !inspecting;
      crew.bubbles.visible = !first || following;
    }
    path.visible = flags.route && !first && focusIndex < 0;
    ring.visible = !first && flags.route && !inspecting;
    lead.visible = !first;
    lake.uniforms.contours.value = flags.contours ? (night ? 0.35 : 1) : 0;
    wreck.visible = flags.wreck;
    lake.reconstruction(flags.wreck);
    lake.light(waterMode, night, first, focusIndex === 4 || focusIndex === 3);
    pins[0].parentNode.hidden = !flags.labels || first;
  }
  function tint() {
    const murky = waterMode === 1;
    const bg = night ? 0x041426 : murky ? 0x336254 : 0x358697;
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
  function overview(instant = false, vertical = false) {
    overhead = vertical;
    focusIndex = -1;
    layers();
    const player = document.getElementById('player');
    const h = container.clientHeight,
      w = container.clientWidth;
    if (!w || !h) return;
    const center = v(-190, 54, -145);
    const angle = vertical ? geo.north : 0.33;
    const tilt = vertical ? 0.0001 : 0.55;
    const offset = v(-Math.sin(angle) * Math.sin(tilt), Math.cos(tilt), Math.cos(angle) * Math.sin(tilt));
    // Project both ends of the outing and the far end of the swim.
    // Keep the camera centered between the top controls and the player.
    const top = w < 540 ? 110 : 126;
    const bottom = (getComputedStyle(player).position === 'absolute' ? player.offsetHeight + 31 : 0) + 10;
    const usable = Math.max(90, h - top - bottom);
    const halfWidth = Math.max(85, w / 2 - (w < 540 ? 52 : 82));
    const points = [stopPoint(0), stopPoint(4), v(...sample(0.75)), v(...sample(0.66))];
    const right = v(Math.cos(angle), 0, Math.sin(angle));
    const up = v().crossVectors(offset, right);
    const focal = h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const local = points.map((p) => {
      p.sub(center);
      return { x: p.dot(right), y: p.dot(up), near: p.dot(offset) };
    });
    let distance = Math.max(540, ...local.map((p) => p.near + (focal * Math.abs(p.x)) / halfWidth));
    let highest, lowest;
    do {
      const ys = local.map((p) => (focal * p.y) / (distance - p.near));
      highest = Math.max(...ys);
      lowest = Math.min(...ys);
      if (highest - lowest <= usable || distance >= 1850) break;
      distance *= 1.04;
    } while (true);
    // Apply a vertical lens shift rather than moving the virtual site.
    camera.setViewOffset(w, h, 0, (bottom - top - highest - lowest) / 2, w, h);
    fly(center, offset.multiplyScalar(distance), instant);
  }
  function stopPoint(i) {
    const { x, z } = marks[Site.stops[i][3]];
    const y = i === 4 ? 10 : i === 3 ? 29 : grid.surface(x, z);
    return v(x, y, z);
  }
  function focus(i, instant = false) {
    overhead = false;
    camera.clearViewOffset();
    focusIndex = i;
    layers();
    const { x, y, z } = stopPoint(i);
    const offset = [
      [25, 142, 138],
      [32, 104, 125],
      [-46, 38, 78],
      [4, 5, 21],
      [32, 7, 21],
      [-35, 85, 124],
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
    crew?.place(t, point, forward, first && !following);
    if (following) {
      camera.position.copy(crew.lens(pool - Site.level.origin));
      controls.target.copy(point);
      controls.target.y += 0.42;
      camera.lookAt(controls.target);
    } else if (first) {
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
    if (following) camera.fov = crewFov();
    frameView();
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    trace();
    if (!first) {
      if (focusIndex < 0) overview(true, overhead);
      else focus(focusIndex, true);
    }
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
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
      const p = stopPoint(i);
      p.y += i === 4 ? 5 : 3;
      p.project(camera);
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
    // A longer near distance in wide views prevents depth flicker
    // between the terrain and the thin road surface on the far bank.
    const near = first ? 0.16 : Math.max(0.16, camera.position.distanceTo(controls.target) * 0.004);
    if (camera.near !== near) {
      camera.near = near;
      camera.updateProjectionMatrix();
    }
    if (night) {
      torch.position.copy(camera.position);
      torch.target.position.copy(controls.target);
    }
    camera.getWorldDirection(lake.uniforms.beam.value);
    lake.update(time, camera.position.y);
    drive(time);
    scenery.update(time, pool - Site.level.origin);
    if (project) {
      camera.getWorldDirection(facing);
      const angle = geo.north - Math.atan2(facing.x, -facing.z);
      needle.style.transform = 'rotate(' + angle + 'rad)';
    }
    // Apply the same daylight loss to the complete rendered image, including
    // custom shaders, animals and particles. Text and controls are separate.
    const depth = pool - Site.level.origin - camera.position.y;
    const brightness = first && waterMode === 1 && !night ? Site.daylight(depth) : 1;
    renderer.domElement.style.filter = brightness < 1 ? 'brightness(' + brightness + ')' : '';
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
  function crewFov() {
    return Math.max(53, THREE.MathUtils.radToDeg(2 * Math.atan(0.58 / camera.aspect)));
  }
  return {
    hasCrew: !!crew,
    seek,
    focus,
    overview,
    northUp() {
      overview(false, true);
    },
    layers,
    level(value) {
      if (!Number.isFinite(value) || value < Site.level.min || value > Site.level.max) return;
      pool = value;
      lake.pool(pool);
      marks = geo.landmarks(grid, Site, pool);
      if (!first && focusIndex === 1) focus(1, true);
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
    perspective(on, withCrew = false) {
      // A quick look at the pair should preserve a hand-orbited site view.
      const restore = !on && following && savedMap;
      savedMap =
        withCrew && !first
          ? {
              position: camera.position.clone(),
              target: controls.target.clone(),
              view: { ...camera.view },
              width: container.clientWidth,
              height: container.clientHeight,
            }
          : null;
      following = !!crew && on && withCrew;
      first = on;
      flight = null;
      controls.enabled = !first;
      camera.fov = following ? crewFov() : first ? 78 : 44;
      frameView();
      camera.updateProjectionMatrix();
      if (first) seek(t);
      else if (
        restore &&
        restore.width === container.clientWidth &&
        restore.height === container.clientHeight
      ) {
        camera.position.copy(restore.position);
        controls.target.copy(restore.target);
        if (restore.view.enabled) {
          camera.view = restore.view;
          camera.updateProjectionMatrix();
        }
        controls.update();
      } else overview();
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
