'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { examples, references } = require('../tools/engines.cjs');
const { demo, render } = require('../tools/compare.cjs');
const cases = examples();
test('JB-104 pinned engine examples survive checkout conversion and reject changes', () => {
  const bytes = readFileSync(require.resolve('../tools/engine.ndjson'));
  const text = bytes.toString().replaceAll('\r\n', '\n');
  assert.deepEqual(references(Buffer.from(text.replaceAll('\n', '\r\n'))), references(bytes));
  for (const change of [text.replace('0.85', '0.86'), text.trimEnd(), text + text])
    assert.throws(() => references(Buffer.from(change)), /fixture/);
  assert.deepEqual(
    cases.map((c) => c.input),
    [
      [0.85, 21, 85, 20, 0],
      [1.01325, 21, 85, 20, 0],
      [0.85, 32, 85, 20, 0],
      [0.85, 21, 75, 20, 0],
      [0.85, 21, 85, 20, 8],
      [0.85, 21, 85, 20, 30],
      [0.85, 21, 85, 30, 11],
      [0.85, 21, 85, 30, 15],
      [0.85, 21, 85, 10, 0],
    ],
  );
});
test('JB-105 ZH-L16C matches 16 nitrogen pressures, required pressure, ceiling, lead and whole-minute limits', () => {
  assert.deepEqual(
    cases.map((c) => c.tengu.hold),
    [31, 36, 53, 23, 23, 1, 0, 'outside', 'capped'],
  );
  for (const {
    input: [station, , , depth],
    juniper: a,
    tengu: b,
  } of cases) {
    assert.equal(a.hold, b.hold);
    assert.equal(a.lead, b.lead);
    assert.ok(Math.abs(a.pressure - (station + depth * 0.0980665)) < 1e-9);
    for (const k of ['pressure', 'ceiling', 'required']) assert.ok(Math.abs(a[k] - b[k]) < 1e-9, k);
    assert.equal(a.n2.length, 16);
    assert.equal(b.n2.length, 16);
    a.n2.forEach((v, i) => assert.ok(Math.abs(v - b.n2[i]) < 1e-9, 'T' + (i + 1)));
  }
  assert.ok(cases[5].juniper.ceiling > 0);
});
test('JB-106 the fixed examples stay out of recorded data even with an injected field', () => {
  const data = demo();
  assert.deepEqual(data.engineCheck, cases);
  assert.ok(render(data).includes('"engineCheck":'));
  assert.ok(
    !render({ rows: [[0, 0, null, null]], engineCheck: 'private-marker' }, true).includes('private-marker'),
  );
  assert.deepEqual(data.engineCheck, cases);
});
