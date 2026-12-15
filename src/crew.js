// Miniature swimmers in local feet, +Y up and +Z forward. No route or clock of their own.
// The scene places root at the sample and supplies its normalized progress to pose().
globalThis.createSwimPair = function createSwimPair(T) {
  'use strict';
  const root = new T.Group();
  const suit = 0x172338,
    rubber = 0x0b1423,
    seam = 0x394862,
    steel = 0xb3c6ce,
    skin = 0xffb77e,
    white = 0xfff8e5,
    red = 0xef243d,
    yellow = 0xdfff22,
    blue = 0x1278ee;
  const ball = new T.SphereGeometry(1, 16, 12),
    box = new T.BoxGeometry(),
    tube = new T.CylinderGeometry(1, 1, 1, 16);
  const material = new T.MeshLambertMaterial({ vertexColors: true });
  const vec = (...xyz) => new T.Vector3(...xyz);
  const joint = (parent, name, x, y, z) => {
    const group = new T.Group();
    group.name = name;
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  };
  // Bake the pieces rigidly attached to each joint into one colored mesh.
  function build(parent, draw) {
    const positions = [],
      colors = [],
      normals = [];
    function piece(geometry, tint, x = 0, y = 0, z = 0, w = 1, h = 1, d = 1, rx = 0, ry = 0, rz = 0) {
      const color = new T.Color(tint);
      const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
      g.scale(w, h, d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
      const { position, normal } = g.attributes;
      for (let i = 0; i < position.count; i++) {
        positions.push(position.getX(i), position.getY(i), position.getZ(i));
        normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
        colors.push(color.r, color.g, color.b);
      }
    }
    const oval = (...args) => piece(ball, ...args),
      block = (...args) => piece(box, ...args);
    const hose = (color, r, ...points) =>
      piece(new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => vec(...p))), 16, r, 7, false), color);
    draw(oval, block, hose, piece);
    const geo = new T.BufferGeometry();
    for (const [name, data] of [
      ['position', positions],
      ['normal', normals],
      ['color', colors],
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(data, 3));
    parent.add(new T.Mesh(geo, material));
  }
  const poses = [];
  function diver(wink) {
    const side = wink ? 1 : -1,
      accent = wink ? red : yellow,
      strap = wink ? red : 0xff4196;
    const body = joint(root, wink ? 'Wink' : 'Bubbles', side * 1.48, 0, 0);
    const width = wink ? 0.65 : 0.54;
    const head = joint(body, 'Mask', 0, 0.28, 1.15);
    const hair = wink ? 0x777477 : 0x3b2724;
    build(head, (oval, block, hose) => {
      oval(wink ? skin : rubber, 0, 0, 0, 0.58, 0.585, 0.55);
      oval(skin, 0, -0.02, 0.19, 0.507, 0.48, 0.41);
      oval(hair, 0, -0.26, 0.28, 0.48, 0.33, 0.373);
      if (wink) {
        oval(0x544a47, 0, 0.405, -0.085, 0.56, 0.24, 0.48);
        for (let i = 0; i < 6; i++) {
          const x = -0.4 + 0.15 * i;
          oval(
            i % 2 ? 0xa6a29a : 0x767277,
            x,
            0.515 - x * x * 0.47,
            0.175,
            0.14,
            0.17,
            0.29,
            -0.21,
            0,
            -0.83,
          );
        }
      } else {
        oval(suit, 0, 0.38, -0.08, 0.535, 0.25, 0.475);
        block(seam, 0, 0.602, -0.025, 0.07, 0.038, 0.35);
      }
      for (const sign of [-1, 1]) {
        if (wink) {
          oval(skin, sign * 0.56, -0.035, 0, 0.085, 0.15, 0.105);
          oval(0xb4b2ad, sign * 0.437, -0.211, 0.283, 0.07, 0.18, 0.092);
        }
        block(rubber, sign * 0.522, 0.092, 0.07, 0.09, 0.135, 0.64);
        block(steel, sign * 0.548, 0.092, 0.09, 0.085, 0.09, 0.135);
        const x = sign * 0.229;
        oval(rubber, x, 0.086, 0.458, 0.332, 0.292, 0.158);
        oval(0x83d4df, x, 0.084, 0.505, 0.296, 0.249, 0.135);
        oval(0xffcf99, x, 0.081, 0.534, 0.265, 0.224, 0.125);
        oval(white, x, 0.056, 0.625, 0.145, 0.156, 0.064);
        oval(wink ? 0x147497 : 0x834327, x - side * 0.034, 0.05, 0.676, 0.088, 0.103, 0.032);
        oval(0x121e30, x - side * 0.037, 0.04, 0.699, 0.058, 0.078, 0.02);
        oval(0xffffff, x - side * 0.06, 0.089, 0.719, 0.026, 0.033, 0.009);
        oval(hair, x, 0.249, 0.614, 0.131, 0.03, 0.029, 0, 0, sign * -0.11);
        oval(0xd4ffff, x + sign * 0.19, 0.163, 0.603, 0.022, 0.063, 0.025, 0, 0, sign * 0.52);
      }
      block(rubber, 0, 0.067, 0.579, 0.105, 0.317, 0.11);
      oval(rubber, 0, -0.069, 0.623, 0.114, 0.115, 0.073);
      oval(rubber, 0, -0.277, 0.645, 0.203, 0.177, 0.106);
      oval(wink ? steel : yellow, 0, -0.277, 0.72, 0.142, 0.127, 0.063);
      oval(seam, 0, -0.277, 0.769, 0.104, 0.091, 0.036);
      hose(
        wink ? rubber : yellow,
        0.047,
        [0, -0.273, 0.696],
        [side * 0.55, -0.42, 0.51],
        [side * 0.79, -0.25, 0.16],
        [side * 0.7, -0.03, -0.61],
        [side * 0.24, 0.42, -1.12],
      );
    });
    build(body, (oval, block, hose, piece) => {
      oval(suit, 0, 0, 0, width, 0.415, 1.04);
      oval(rubber, 0, 0.135, 0.17, width + 0.065, 0.359, 0.856);
      // Blue cylinder with a rounded crown, steel valve and two bands.
      piece(tube, blue, 0, 0.55, -0.07, 0.323, 1.51, 0.323, Math.PI / 2);
      for (const sign of [-1, 1]) {
        oval(blue, 0, 0.55, -0.07 + sign * 0.755, 0.323, 0.323, 0.155);
        piece(tube, rubber, 0, 0.55, -0.07 + sign * 0.48, 0.337, 0.119, 0.337, Math.PI / 2);
        block(seam, sign * (width - 0.04), 0.317, 0.21, 0.186, 0.2, 1.14, 0.12);
        block(strap, sign * (width - 0.03), 0.42, 0.505, 0.176, 0.062, 0.124, 0.12);
        oval(suit, sign * width, -0.047, 0.48, 0.198, 0.196, 0.45, 0.32, sign * -0.3);
        oval(suit, sign * (width + 0.15), -0.22, 0.873, 0.165, 0.16, 0.476, 0.16, sign * 0.09);
        oval(accent, sign * (width + 0.18), -0.289, 1.168, 0.165, 0.161, 0.065);
        oval(wink ? rubber : yellow, sign * (width + 0.17), -0.33, 1.385, 0.154, 0.132, 0.225);
        oval(wink ? rubber : yellow, sign * (width + 0.054), -0.32, 1.35, 0.095, 0.09, 0.13);
      }
      block(steel, 0, 0.55, 0.843, 0.244, 0.229, 0.15);
      block(rubber, 0, 0.55, 0.933, 0.405, 0.123, 0.115);
      oval(rubber, 0, 0, -0.493, width * 0.99, 0.403, 0.13);
    });
    const legs = [];
    for (const sign of [-1, 1]) {
      const hip = joint(body, 'Hip', sign * 0.275, 0, -0.614);
      const knee = joint(hip, 'Knee', 0, 0, -0.99);
      const ankle = joint(knee, 'Ankle', 0, 0, -0.914);
      build(hip, (oval) => {
        oval(suit, 0, 0, -0.46, 0.235, 0.21, 0.675);
        oval(seam, 0, -0.075, -0.923, 0.21, 0.165, 0.226);
      });
      build(knee, (oval) => {
        oval(suit, 0, 0, -0.4, 0.187, 0.183, 0.571);
        oval(rubber, 0, 0, -0.858, 0.165, 0.168, 0.223);
      });
      build(ankle, (oval, block) => {
        const fin = wink ? red : white;
        oval(rubber, 0, 0, -0.128, 0.18, 0.119, 0.324);
        block(fin, 0, -0.017, -0.79, 0.52, 0.076, 1.32);
        for (const edge of [-1, 1]) block(rubber, edge * 0.25, 0.004, -0.79, 0.047, 0.102, 1.35);
        if (wink) block(white, 0, -0.017, -1.006, 0.493, 0.087, 0.179, 0, 0.59);
        else block(0xc1dbdc, 0, 0.026, -0.909, 0.038, 0.023, 0.883);
      });
      legs.push({ sign, hip, knee, ankle });
    }
    const breath = joint(body, 'Exhale', side * 0.51, 0, 1.53);
    build(breath, (oval) => {
      for (let i = 0; i < 5; i++) {
        const r = 0.036 + 0.014 * i;
        oval(0x9be6ee, 0.1 * Math.sin(i * 4), i * 0.17, 0.07 * Math.cos(i), r, r, r);
      }
    });
    poses.push((t) => {
      const cycle = t * 2 * Math.PI;
      const kick = cycle * (wink ? 29 : 32) + (wink ? 1.4 : 0);
      body.position.y = 0.069 * Math.sin(kick * 0.5);
      body.rotation.set(-0.14 + 0.03 * Math.sin(kick), -side * 0.13, side * 0.057 * Math.cos(kick * 0.5));
      head.rotation.set(
        -0.39,
        -side * (0.09 + 0.31 * Math.pow(Math.max(0, Math.cos(5 * cycle)), 4)),
        side * 0.07,
      );
      legs.forEach(({ sign, hip, knee, ankle }) => {
        hip.rotation.set(-0.17 + sign * 0.23 * Math.sin(kick), -sign * 0.19, 0);
        knee.rotation.x = 0.51 + sign * 0.29 * Math.sin(kick - 0.9);
        ankle.rotation.set(-0.21 + sign * 0.17 * Math.sin(kick - 1.7), -sign * 0.087, 0);
      });
      const rise = (t * (wink ? 14 : 12) + (wink ? 0.26 : 0.06)) % 1;
      breath.position.y = rise * 2.1;
      breath.position.x = side * (0.51 + 0.19 * Math.sin(rise * 5));
      breath.scale.setScalar(Math.min(1, rise * 10, (1 - rise) * 7));
    });
    return body;
  }
  const bubbles = diver(false),
    wink = diver(true);
  // World coordinates are feet above the scene datum. Turn with the route
  // while staying in horizontal trim. The observer sees only Wink in diver view.
  function place(t, point, forward, diverView) {
    root.position.copy(point);
    root.rotation.y = Math.atan2(forward.x, forward.z);
    for (const f of poses) f(t);
    wink.position.x = diverView ? -3.1 : 1.48;
    wink.position.z = diverView ? 4 : 0;
  }
  // Keep the lens under the surface while looking back at both faces.
  function lens(waterY) {
    const lift = Math.min(3.8, waterY - root.position.y - 0.5);
    return vec(0.42, lift, 4.8).applyQuaternion(root.quaternion).add(root.position);
  }
  return { root, bubbles, wink, place, lens };
};
