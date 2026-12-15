// Display coordinates in feet, east/up/south. No route or depth goes into a plan.
const Site = (() => {
  const level = Object.freeze({ min: 4845, max: 4870, reference: 4857.83, origin: 4800 });
  const wreck = Object.freeze({ x: -2.5, z: 37.5 });
  // Progress, x, y above local origin at reference pool, z. The camera
  // rises and falls near the surface and stays fixed over the deeper bed.
  const knots = [
    [0, -153, 53, -7],
    [0.09, -144, 48, 12],
    [0.2, -110, 37, 29],
    [0.32, -67, 30, 43],
    [0.42, -32, 24, 59],
    [0.49, 0, 17, 55.5],
    [0.535, 17, 13.5, 48],
    [0.62, 35, 22, 64],
    [0.69, 8, 28, 82],
    [0.8, -86, 33, 89],
    [0.91, -157, 43, 48],
    [0.96, -162, 50, 17],
    [1, -153, 53, -7],
  ];
  function position(t, pool = level.reference) {
    const point = interpolate(t);
    const submergence = level.reference - level.origin - point[1];
    point[1] += (pool - level.reference) * Math.max(0, Math.min(1, (30 - submergence) / 24));
    return point;
  }
  function interpolate(t) {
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
      'Find the row of parking bays on the lake side of the bend. The inlet is southeast of the cars. Follow the curve of the shore with your eyes, then check your invitation for the meeting spot.',
      'parking',
      'CarFront',
    ],
    [
      'The inlet',
      'A V in the shoreline',
      'Watch the V move as you change Lake elevation in View options. The road stays put while the water reaches farther up the draw. Ask your guide where the group will enter and exit today.',
      'inlet',
      'Waves',
    ],
    [
      'East wall',
      'From bluff to ledge',
      'Look for the point of rock east of the inlet. Switch to clear water and follow the cliff face down. The pickup lies farther to the east, on the submerged slope.',
      'bluff',
      'Mountain',
    ],
    [
      'Rock garden',
      'Look for the whiskers',
      'Look between the boulders. A catfish can look like a shadow until its whiskers move. Watch for walleye in open water and tiny crayfish among the rocks.',
      'rocks',
      'Fish',
    ],
    [
      'The wreck',
      'Wheels facing up',
      'Look for the tires first, then the rails above the upside-down pickup. Local divers remember a folded trailer here. Switch off the wreck in View options to see the survey alone.',
      'wreck',
      'Truck',
    ],
    [
      'Back on shore',
      'What caught your eye?',
      'Picture the shoreline from the water. Back at the vehicles, compare what you actually saw with the preview. Save questions and observations for your debrief.',
      'parking',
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
  return { level, wreck, position, stops, chapter, knots };
})();
if (typeof module !== 'undefined') module.exports = Site;
