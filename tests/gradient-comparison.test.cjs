'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { demo, compare } = require('../tools/compare.cjs');
const { runs, rows } = demo();
test('JB-101 signed model comparisons keep agreement separate from excluded readings', () => {
  const expected = [
    [290, 0, 0, 189],
    [108, 188, 0, 183],
    [0, 297, 0, 182],
    [0, 0, 297, 182],
  ];
  for (const [i, r] of runs.entries()) {
    const { legs, tissues, capped } = r.gaps;
    for (const groups of [legs, tissues]) {
      const totals = ['higher', 'same', 'lower'].map((k) => groups.reduce((n, g) => n + g[k], 0));
      assert.deepEqual([...totals, capped], expected[i]);
      assert.equal(totals[1], r.ndl.matches);
      assert.equal(totals[0] + totals[1] + totals[2] + capped + 2, rows.length);
    }
    assert.equal(
      legs.reduce((n, g) => n + g.skipped, 0),
      capped + 2,
    );
    assert.deepEqual(legs[3], { key: 720, skipped: 121, same: 0, higher: 0, lower: 0, peak: null });
  }
  assert.deepEqual(
    runs[1].gaps.legs.map((g) => g.skipped),
    [38, 0, 26, 121],
  );
  assert.deepEqual(
    runs[1].gaps.legs.map((g) => [g.higher, g.same]),
    [
      [4, 18],
      [96, 144],
      [8, 26],
      [0, 0],
    ],
  );
  assert.equal(
    runs[2].gaps.legs.every((g) => g.peak === null),
    true,
  );
});
test('JB-102 identify direct four-minute tissue and earliest largest difference per group', () => {
  assert.deepEqual(
    runs[1].gaps.tissues.map((g) => [g.key, g.higher, g.same, g.peak.sec]),
    [
      [4, 102, 158, 104],
      [5, 3, 13, 90],
      [6, 3, 17, 656],
    ],
  );
  assert.deepEqual(runs[0].gaps.legs[2].peak, { sec: 658, delta: 22 });
  assert.deepEqual(runs[3].gaps.legs[2].peak, { sec: 666, delta: -26 });
  for (const r of runs) {
    for (const group of ['legs', 'tissues']) {
      const buckets = r.gaps[group];
      for (const [i, g] of buckets.entries()) {
        const deltas = [];
        for (const [sec, , ref] of rows) {
          const v = r.frames[sec].ndl;
          if (!Number.isInteger(ref) || ref === 99 || !Number.isInteger(v)) continue;
          const key =
            group === 'legs'
              ? [0, 120, 600, 720].filter((t) => t <= sec).at(-1)
              : r.predictions.trace[sec][0].tissue;
          if (g.key === key) deltas.push({ sec, delta: v - ref });
        }
        assert.equal(deltas.length, g.higher + g.same + g.lower);
        const largest = deltas
          .filter((x) => x.delta)
          .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta) || a.sec - b.sec)[0];
        assert.deepEqual(g.peak, largest ?? null, group + ' ' + i);
      }
    }
  }
});
test('JB-103 synthetic grouping stays out of recorded traces', () => {
  const local = compare(
    { stationBar: 0.85, oxygen: 21, high: 85, low: 50, rows: rows.slice(0, 120), unit: 'm' },
    [[0.85, 9]],
  );
  assert.equal('gaps' in local.runs[0], false);
});
