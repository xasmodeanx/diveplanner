// Illustrative coordinates only. Model distances and time have no operational units.
const Site = (() => {
  const shorelineProfile = [
    [-58, 20],
    [-36, 12],
    [-18, 8],
    [-15, -4],
    [-11, -17],
    [-4, -8],
    [6, -4],
    [10, 3],
    [13, 10],
    [22, 3],
    [34, -6],
    [45, -24],
    [58, -32],
  ];
  function getShorelineZ(x) {
    if (x <= shorelineProfile[0][0]) return shorelineProfile[0][1];
    for (let i = 0; i < shorelineProfile.length - 1; i++) {
      const p1 = shorelineProfile[i],
        p2 = shorelineProfile[i + 1];
      if (x >= p1[0] && x <= p2[0]) {
        const t = (x - p1[0]) / (p2[0] - p1[0]),
          st = (1 - Math.cos(t * Math.PI)) * 0.5;
        return p1[1] + st * (p2[1] - p1[1]);
      }
    }
    return shorelineProfile[shorelineProfile.length - 1][1];
  }
  function floorAt(x, z) {
    const zShore = getShorelineZ(x),
      d = z - zShore;
    if (d <= 0) {
      const landRiseFt = Math.min(18.0, Math.pow(-d, 0.75) * 2.2),
        scrubBump = Math.sin(x * 0.35) * Math.cos(z * 0.35) * 0.45;
      let rawLandY = (landRiseFt + scrubBump) / 4.0;
      const distToLot = Math.hypot((x + 22) * 0.5, z + 27);
      if (distToLot < 18.0) {
        const flatBlend = Math.max(0, 1 - Math.pow(distToLot / 18.0, 2.5));
        rawLandY = rawLandY * (1 - flatBlend) + 4.5 * flatBlend;
      }
      return Math.max(0.05, rawLandY);
    }
    let lowPoolDepthFt =
      d <= 6.0 ? d * 7.5 : d <= 18.0 ? 45.0 + (d - 6.0) * 2.15 : Math.min(80.0, 70.8 + (d - 18.0) * 0.55);
    if (x > -16 && x < 6 && z < 8) {
      const inletFactor = Math.exp(-Math.pow((x + 5) / 9, 2)) * Math.max(0, (8 - z) / 25);
      lowPoolDepthFt *= 1 - inletFactor * 0.48;
    }
    const bowlSW = Math.exp(-(Math.pow(x + 12, 2) + Math.pow(z - 27, 2)) / 45) * 6.5;
    const bowlSE = Math.exp(-(Math.pow(x - 16, 2) + Math.pow(z - 34, 2)) / 50) * 7.5;
    lowPoolDepthFt = Math.min(80.0, lowPoolDepthFt + bowlSW + bowlSE);
    const distToTruck = Math.hypot(x - 14, z - 15);
    if (distToTruck < 4.8) {
      const blend = Math.max(0, 1 - Math.pow(distToTruck / 4.8, 2));
      lowPoolDepthFt = lowPoolDepthFt * (1 - blend) + 45.0 * blend;
    }
    return -(lowPoolDepthFt / 4.0);
  }
  // Progress, x, y, z. The return swings lakeward of the projecting bluff.
  const knots = [
    [0, -10, -0.45, -12],
    [0.08, -9, -1.4, -7],
    [0.18, -6, -3, 0],
    [0.3, 1, -5.4, 8],
    [0.42, 5, -6.2, 15],
    [0.5, 9, -6, 23],
    [0.59, 17, -6.3, 24],
    [0.64, 19, -5.7, 26],
    [0.68, 18, -4.6, 29],
    [0.74, 11, -3.4, 30],
    [0.84, 0, -3, 14],
    [0.94, -10, -1.8, 0],
    [1, -10, -0.45, -12],
  ];
  function position(t) {
    if (t <= 0) return knots[0].slice(1);
    if (t >= 1) return knots.at(-1).slice(1);
    const end = knots.findIndex((p) => p[0] >= t);
    const a = knots[end - 1],
      b = knots[end],
      f = (t - a[0]) / (b[0] - a[0]);
    const prev = knots[end - 2] || a,
      next = knots[end + 1] || b;
    return [1, 2, 3].map((i) => {
      const m = ((b[i] - prev[i]) / (b[0] - prev[0])) * (b[0] - a[0]);
      const n = ((next[i] - a[i]) / (next[0] - a[0])) * (b[0] - a[0]);
      return (
        a[i] * (1 - 3 * f * f + 2 * f * f * f) +
        m * f * (1 - f) * (1 - f) +
        b[i] * f * f * (3 - 2 * f) +
        n * f * f * (f - 1)
      );
    });
  }
  const stops = [
    [
      'Picnic Road',
      'The pullout',
      'Start above the cove. Find the pullout between the junipers and look for the notch in the shore below. Check your invitation for where the group is meeting.',
      -22,
      -27,
      'CarFront',
    ],
    [
      'The inlet',
      'A V in the shoreline',
      'From above, the shore folds into a narrow V. Follow the curve with your eyes from dry ground to the first submerged ledges. Ask your guide where the group will enter and exit today.',
      -10,
      -14,
      'Waves',
    ],
    [
      'East wall',
      'From bluff to ledge',
      'See how the bluff continues below the surface? Switch to clear water and trace the edge. The ledges give this corner of the lake its shape.',
      12,
      8,
      'Mountain',
    ],
    [
      'Rock garden',
      'Look for the whiskers',
      'Look between the boulders. A catfish can look like a shadow until its whiskers move. Watch for walleye in open water and tiny crayfish among the rocks.',
      2,
      6,
      'Fish',
    ],
    [
      'The wreck',
      'Wheels facing up',
      'A pickup lies upside down with a folded trailer above it. Look for the tires first, then the twin rails of the trailer. The truck’s pose comes from local dives here.',
      14,
      15,
      'Truck',
    ],
    [
      'Back on shore',
      'What caught your eye?',
      'Picture the shoreline from the water. Back at the vehicles, compare what you actually saw with the preview. Save questions and observations for your debrief.',
      -19,
      -25,
      'MessageCircle',
    ],
  ];
  const chapters = [
    [0, 'The inlet'],
    [0.12, 'Below the surface'],
    [0.23, 'Along the wall'],
    [0.41, 'Wreck in view'],
    [0.52, 'The folded trailer'],
    [0.67, 'Looking back'],
    [0.86, 'Return to the cove'],
    [1, 'Back at the inlet'],
  ];
  const chapter = (t) => chapters.filter((p) => p[0] <= t).at(-1)[1];
  return { floorAt, position, stops, chapter, knots };
})();
if (typeof module !== 'undefined') module.exports = Site;
