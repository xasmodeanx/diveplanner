const { test } = require('node:test');
const assert = require('node:assert/strict');
const D = require('../src/profile.js');
const B = require('../src/budget.js');
const divers = D.examplePair();
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' vs ' + b);
test('JB-107 donor inherits only post-event demand and a delay, preserving unmet gas', () => {
  const s = D.compile({
    knots: [
      [0, 0],
      [1, 10],
      [9, 10],
      [10, 0],
    ],
    unit: 'm',
    stationBar: 0.85,
    oxygen: 21,
    divers,
  });
  const event = { markerBar: 50, when: 1, person: 0, donor: 1, factor: 2, delay: 3 };
  const r = B.review(s, divers, event);
  const down = (18 * (0.85 + 0.0980665 * 5)) / 1.01325;
  const level = (18 * (0.85 + 0.980665)) / 1.01325;
  near(r.at(2)[1].usedL, down + 3 * level);
  near(r.rows[1].usedL, down + 3 * (11 * level + down));
  near(r.rows[0].usedL, down);
  assert.equal(r.rows[0].remainingBar, null);
  const own = B.review(s, divers, {
    ...event,
    donor: null,
    delay: 0,
    factor: 1,
    markerBar: s.at(5).divers[0].remainingBar,
  });
  near(own.rows[0].crossing, 5);
  assert.equal(own.first, own.rows[1].crossing);
  near(own.rows[1].remainingBar, s.at(10).divers[1].remainingBar);
  const empty = B.review(s, divers, { ...event, factor: 5, delay: 30, markerBar: 0 }).rows[1];
  assert.ok(empty.shortfallL > 0);
  near(empty.shortfallL, -empty.marginL);
  for (const bad of [{ donor: 0 }, { factor: NaN }, { markerBar: -1 }, { delay: 31 }, { when: 10 }])
    assert.throws(() => B.review(s, divers, { ...event, ...bad }));
});
