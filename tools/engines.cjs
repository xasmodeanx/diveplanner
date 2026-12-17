// JB-104. Only the pinned output of check_engine.py belongs in this build.
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { segment, gradients, predict } = require('./pressure.cjs');

function references(bytes) {
  // A checkout may have converted LF to CRLF. Hash and parse the same text.
  const text = bytes.toString('utf8').replaceAll('\r\n', '\n');
  if (
    createHash('sha256').update(text).digest('hex') !==
    '243d9075da3f1bb1fb5e5e8eb0951f99a765e3ed9e019e64521c89fd5334b5d0'
  )
    throw new Error('Unexpected DecoTengu fixture. Reproduce the nine examples before building.');
  return text
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line));
}

// JB-105. Use the same implementation as the replay, including its entire ascent.
function project([station, oxygen, high, metres, minutes]) {
  const initial = Array(16).fill(0.79 * (station - 0.0627));
  const bottom = segment(initial, 0, metres, 2, station, oxygen);
  const n2 = minutes ? segment(bottom, metres, metres, minutes, station, oxygen) : bottom;
  const { ambientBar, requiredBar, ceilingM } = gradients(n2, station, metres, high);
  const { status, minutes: hold } = predict(n2, station, metres, oxygen, high, 10, 4);
  return {
    pressure: ambientBar,
    n2,
    required: requiredBar.value,
    lead: requiredBar.compartment,
    ceiling: ceilingM,
    hold: status === 'boundary' ? hold : status,
  };
}
function examples() {
  return references(readFileSync(join(__dirname, 'engine.ndjson'))).map(({ input, ...tengu }) => ({
    input,
    tengu,
    juniper: project(input),
  }));
}
module.exports = { examples, references };
