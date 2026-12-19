const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../src/profile.js');
const T = require('../src/team.js');
const row = (change = {}) => ({
  id: 2,
  name: '',
  kind: 'AL80',
  label: '',
  water: '',
  start: '3000',
  unit: 'psi',
  amount: '15',
  basis: 'psi/min',
  reference: '1.01325',
  source: { tank: 'AL80', basis: 'psi/min', reference: '1.01325' },
  ...change,
});
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + ' differs from ' + b);
const end = (divers) => D.onRoute('wall', 21, 0.85, divers).at(23).divers;
test('JB-075 reference pressure belongs to the SAC, independent of station and display', () => {
  const a = row(),
    b = row({ reference: '0.85' });
  b.source.reference = b.reference;
  const c = row({
    basis: 'bar/min',
    amount: String(15 * D.psiBar),
    unit: 'bar',
    start: String(3000 * D.psiBar),
  });
  c.source.basis = c.basis;
  const [x, y, z] = end([a, b, c].map((r) => T.read(r).diver));
  const load = 23 * 0.85 + 712.5 * 0.3048 * 0.0980665;
  near(x.remainingBar / D.psiBar, 3000 - (15 * load) / 1.01325);
  near(y.remainingBar / D.psiBar, 3000 - (15 * load) / 0.85);
  near(x.remainingBar, z.remainingBar);
  near(x.usedL, (load * 15 * 77.4 * 28.316846592) / 3000 / 1.01325);
});
test('JB-075 one demand, four fills. Internal volume and rated capacity are distinct', () => {
  const list = [
    ['AL80', 3000, 77.4],
    ['HP100', 3442, 101.3],
    ['LP85', 2640, 81.1],
    ['Other', 200],
  ];
  const team = list.map(
    ([kind, start], i) =>
      T.read(
        row({
          kind,
          start: String(start),
          label: 'AL80',
          water: '12',
          unit: i === 3 ? 'bar' : 'psi',
          basis: i === 1 ? 'ft³/min' : 'L/min',
          amount: i === 1 ? String(18 / 28.316846592) : '18',
        }),
      ).diver,
  );
  const data = end(team);
  const used = (18 * (23 * 0.85 + 712.5 * 0.3048 * 0.0980665)) / 1.01325;
  for (const [i, d] of data.entries()) {
    const [, start, cap] = list[i];
    near(d.usedL, used);
    near(
      d.remainingBar,
      cap ? (start - (start * used) / (28.316846592 * cap)) * D.psiBar : 200 - (used * 1.01325) / 12,
    );
  }
});
test('JB-075 pressure provenance and bounded, unambiguous inputs', () => {
  for (const [change, field] of [
    [{ kind: 'Unknown' }, 'kind'],
    [{ kind: 'Other' }, 'label'],
    [{ kind: 'Other', label: 'AL80' }, 'water'],
    [{ kind: 'Other', label: 'AL80', water: '11' }, 'amount'],
    [{ kind: 'HP100' }, 'amount'],
    [{ source: null }, 'amount'],
    [{ reference: '' }, 'reference'],
    [{ reference: '0.85' }, 'reference'],
    [{ basis: 'bar/min' }, 'amount'],
    [{ basis: 'litres' }, 'basis'],
    [{ amount: '1e1' }, 'amount'],
    [{ amount: '0' }, 'amount'],
    [{ amount: '400' }, 'amount'],
    [{ start: '3001' }, 'start'],
    [{ unit: 'atm' }, 'start'],
    [{ start: ' ' }, 'start'],
  ])
    assert.equal(T.read(row(change)).field, field);
});
test('JB-076 unlimited demand is separate from empty gauge. Team is one snapshot', () => {
  const a = T.read(row({ start: '100' })),
    b = T.read(row());
  for (const route of ['wall', '45', '60']) {
    const profile = D.onRoute(route, 32, 1.01325, [a.diver, b.diver]);
    const [x, y] = profile.at(profile.end).divers;
    assert.equal(x.remainingBar, 0);
    near(x.shortfallL, y.usedL - (100 * 77.4 * 28.316846592) / 3000);
    assert.equal(y.shortfallL, 0);
    assert.deepEqual(profile.points, D.example(route, 32, 1.01325).points);
  }
  const p = D.onRoute('wall', 21, 0.85, Array(12).fill(b.diver));
  b.diver.startBar = 0;
  assert.equal(p.at(0).divers.length, 12);
  near(p.at(0).divers[11].remainingBar, 3000 * D.psiBar);
  for (const n of [0, 13]) assert.throws(() => end(Array(n).fill(a.diver)));
});
test('JB-076 only actual deficits count at the depletion boundary', () => {
  const [empty, short, left] = end(
    [0, -1e-7, 1e-7].map((delta) => ({
      startBar: 73.524783249 + delta,
      tank: { waterL: 10 },
      rate: { litresMin: 18 },
    })),
  );
  assert.equal(empty.remainingBar, 0);
  assert.equal(empty.shortfallL, 0);
  assert.ok(short.shortfallL > 0 && !short.remainingBar);
  assert.ok(left.remainingBar > 0 && !left.shortfallL);
});
