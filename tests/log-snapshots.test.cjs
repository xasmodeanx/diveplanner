'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { decode, align } = require('../tools/pnf.cjs');
const { compare, demo } = require('../tools/compare.cjs');

function stream() {
  const bytes = Buffer.alloc(32 * 16);
  bytes[0] = 16;
  bytes.writeUInt32BE(1234567, 12);
  bytes[32] = 18;
  for (const [start, t] of [
    [64, 0],
    [288, 241],
  ]) {
    for (let j = 0; j < 6; j++) {
      const base = start + 32 * j;
      bytes[base] = 112 + j;
      for (let k = 0; k < 7; k++) {
        const i = 7 * j + k;
        bytes.writeFloatLE(i < 16 ? 0.625 + i / 64 : 0.001, base + 4 + 4 * k);
      }
    }
    bytes.writeUInt32BE(1234567 + t, start + 188);
    bytes[start + 192] = 1;
  }
  return bytes;
}
test('JB-087 record order, byte order, timestamp, gas and explicit alignment', () => {
  const bytes = stream(),
    s = decode(bytes);
  assert.equal(s.length, 2);
  assert.equal(s[1].preceding, 1);
  assert.equal(s[1].elapsed, 241);
  assert.deepEqual(
    s[0].n2,
    Array.from({ length: 16 }, (_, i) => 0.625 + i / 64),
  );
  assert.ok(Math.abs(s[1].he[0] - 0.001) < 1e-8);
  assert.equal(align(s, 10).samples[1].sec, 251);
  assert.throws(() => align(s));
  s[0].he[4] = 0.25;
  assert.throws(() => align(s, 10));
  for (const edit of [
    (b) => (b[96] = 112),
    (b) => (b[65] = 1),
    (b) => (b[32 + 18] = 3),
    (b) => b.writeFloatLE(NaN, 68),
    (b) => b.writeUInt32BE(1234567, 288 + 188),
  ]) {
    const copy = Buffer.from(bytes);
    edit(copy);
    assert.throws(() => decode(copy));
  }
  assert.throws(() => decode(bytes.subarray(0, 416)));
});
const fixture = {
  unit: 'm',
  stationBar: 0.85,
  low: 50,
  high: 85,
  oxygen: 21,
  rows: Array.from({ length: 123 }, (_, i) => [2 * i, 20, null, null]),
};
const record = (samples) => ({ origin: 'first-sample', unit: 'bar', samples });
const initial = { sec: 0, n2: Array(16).fill(0.621967) };
test('JB-088 hold projection uses all compartments and an independent input at the exact second', () => {
  const halves = [4, 8, 12.5, 18.5, 27, 38.3, 54.3, 77, 109, 146, 187, 239, 305, 390, 498, 635];
  const solution = (sec) => halves.map((h) => 2.1714177 + (0.621967 - 2.1714177) * 2 ** (-sec / (60 * h)));
  const n2 = solution(240);
  n2[3] += 0.1;
  const series = record([
    initial,
    { sec: 239, n2: solution(239) },
    { sec: 240, n2 },
    { sec: 242, n2: solution(242) },
  ]);
  const r = compare(fixture, [[0.85, 10]], series).runs[0];
  const [a, b, c, d] = r.snapshots;
  assert.equal(a.delta, null);
  assert.equal(a.largest, null);
  assert.ok(b.delta.every((x) => Math.abs(x) < 1e-10));
  assert.ok(Math.abs(c.seeded[0] - 1.39669235) < 1e-8);
  assert.ok(Math.abs(c.delta[3] + 0.1) < 1e-10);
  assert.equal(c.largest, 4);
  assert.equal(c.seededHold, 28);
  assert.equal(c.snapshotHold, 26);
  assert.equal(r.frames[240].ndl, 28);
  assert.ok(d.delta.every((x) => Math.abs(x) < 1e-10));
  assert.ok(Math.abs(c.slow - (2.1714177 + (0.621967 - 2.1714177) * 2 ** (-4 / 5))) < 1e-9);
  n2.fill(1);
  assert.notEqual(c.n2[3], 1);
});
test('JB-088 invalid snapshot histories never produce a paired estimate', () => {
  for (const s of [
    { ...record([initial]), unit: 'psi' },
    { ...record([initial]), origin: null },
    record([]),
    record([initial, initial]),
    record([{ ...initial, sec: 10 }, initial]),
    record([{ ...initial, sec: 245 }]),
    record([{ ...initial, sec: 2.5 }]),
    record([{ ...initial, n2: Array(16) }]),
    record([{ ...initial, n2: [0.5] }]),
    record([{ ...initial, privateNote: 'sentinel' }]),
  ]) {
    assert.throws(() => compare(fixture, [[0.85, 10]], s));
  }
});
test('JB-089 synthetic snapshots stay fixed across pressure and GF changes', () => {
  const [sea, rate, reference, strict] = demo().runs;
  for (const r of [sea, rate, strict])
    assert.deepEqual(
      r.snapshots.map((x) => x.n2),
      reference.snapshots.map((x) => x.n2),
    );
  const s = reference.snapshots[1];
  assert.equal(s.sec, 241);
  assert.equal(s.n2[0], s.slow);
  assert.ok(Math.abs(s.delta[0] - 0.0999) < 0.0001);
  assert.notEqual(sea.snapshots[1].delta[0], s.delta[0]);
  assert.deepEqual(strict.snapshots[1].delta, s.delta);
  assert.equal(s.largest, 1);
  assert.equal(rate.ndl.first.sec, 90);
});
