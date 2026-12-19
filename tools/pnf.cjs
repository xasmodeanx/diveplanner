// JB-087. Local research adapter for already unpacked 32-byte PNF records.
// Layout hypothesis: https://github.com/snehankekre/pnf/blob/main/SPEC.md §7.1
// No file access, identifiers or absolute times in the result. The caller
// verifies container integrity, device family, sample rate and gas history.
'use strict';
function requireField(ok) {
  if (!ok) throw RangeError('Unsupported PNF tissue record stream');
}
function decode(buffer) {
  requireField(Buffer.isBuffer(buffer) && buffer.length >= 32 && buffer.length % 32 === 0);
  let start,
    model,
    count = 0;
  const snapshots = [];
  for (let at = 0; at < buffer.length; at += 32) {
    const kind = buffer[at];
    if (kind === 0x10) {
      requireField(start === undefined && count === 0);
      start = buffer.readUInt32BE(at + 12);
    }
    if (kind === 0x12) {
      requireField(model === undefined);
      model = buffer[at + 18];
    }
    if (kind === 1) count++;
    if (kind < 0x70 || kind > 0x75) continue;
    requireField(kind === 0x70 && start !== undefined && at + 192 <= buffer.length);
    const v = [];
    for (let j = 0; j < 6; j++) {
      const base = at + 32 * j;
      requireField(buffer[base] === 0x70 + j && buffer.readUIntBE(base + 1, 3) === 0);
      for (let k = 4; k < 32 && v.length < 32; k += 4) v.push(buffer.readFloatLE(base + k));
    }
    const n2 = v.slice(0, 16),
      he = v.slice(16);
    requireField(n2.every((x) => Number.isFinite(x) && x > 0 && x <= 6));
    requireField(he.every((x) => Number.isFinite(x) && x >= 0 && x <= 6));
    const elapsed = buffer.readUInt32BE(at + 188) - start;
    requireField(elapsed >= 0 && (snapshots.length ? elapsed > snapshots.at(-1).elapsed : count === 0));
    snapshots.push({ elapsed, preceding: count, n2, he });
    at += 160;
  }
  requireField(model === 0 && snapshots.length > 0 && count > 0);
  return snapshots;
}
// Deliberately no default for clock offset. Model nitrogen only. A small
// residual He word is retained by decode but omitted here on verified air
// and nitrox traces. Never infer breathing gas from these tissue values.
function align(snapshots, offsetSec) {
  requireField(Array.isArray(snapshots) && snapshots.length && Number.isSafeInteger(offsetSec));
  const samples = Array.from(snapshots, ({ elapsed, n2, he }) => {
    requireField(he.length === 16 && he.every((x) => x >= 0 && x <= 0.00101));
    const sec = elapsed + offsetSec;
    requireField(Number.isSafeInteger(sec) && sec >= 0);
    return { sec, n2: n2.slice() };
  });
  return { origin: 'first-sample', unit: 'bar', samples };
}
module.exports = { decode, align };
