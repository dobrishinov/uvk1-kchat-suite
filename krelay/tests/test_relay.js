// KRelay with KChat (3.0, or KCHAT=...): A and B do not hear each other, R hears both. Frames sent
// for one message: direct to one, to everyone ONE and ALL.
const path = require('path');
const { makeNet } = require('./net.js');
const K = process.env.KCHAT || path.join(__dirname, '..', '..', 'kchat', 'KChat.app'), R = path.join(__dirname, '..', 'KRelay.app');
const apart = (x, y) => (f, t) => !((f === x && t === y) || (f === y && t === x));
const sent = (r) => r.logs.filter((l) => /sent/.test(l)).length;
const shown = (r) => r.logs.filter((l) => /received/.test(l) && !/spoilt|not read/.test(l)).length;
function trial(seed, kind) {
  // A, B, C: A and C close together; B far, only through the relay
  const hears = (f, t) => apart('LZ1AA', 'LZ2BB')(f, t) && apart('LZ3CC', 'LZ2BB')(f, t);
  const net = makeNet([K, R, K, K].slice(0, kind === 'direct' ? 3 : 4), ['LZ1AA', 'LZ0RL', 'LZ2BB', 'LZ3CC'].slice(0, kind === 'direct' ? 3 : 4), { seed, hears });
  const [A, RL, B] = net.radios, C = net.radios[3] || { logs: [] }; net.all(800);
  if (kind === 'ALL') { net.key(A, 'MENU'); net.key(A, 'DOWN'); net.key(A, 'MENU'); net.key(A, 'EXIT'); }
  if (kind === 'direct') {                               // B says something first (A hears it through R), then A writes to B
    net.key(B, '7'); net.all(1100); net.key(B, 'MENU'); net.all(16000);
    net.key(A, 'UP'); net.key(A, 'DOWN'); net.key(A, 'F'); net.key(A, 'F'); net.all(200);   // TO: ? then B
  }
  const s0 = [A, B, C].map(sent), b0 = shown(B), r0 = sent(RL);
  net.key(A, '2'); net.all(1100); net.key(A, 'MENU'); net.all(kind === 'ALL' ? 20000 : 16000);
  const d = [A, B, C].map((r, i) => sent(r) - s0[i]);
  const rel = RL.logs.filter((l) => /sent/.test(l)).length - r0;
  return { A: d[0], B: d[1], C: d[2], relayed: rel, bGot: shown(B) - b0 };
}
for (const kind of ['direct', 'ONE', 'ALL']) {
  const rows = []; for (let s = 1; s <= 6; s++) rows.push(trial(s * 17, kind));
  const avg = (k) => (rows.reduce((a, r) => a + r[k], 0) / rows.length).toFixed(1);
  console.log(`${kind.padEnd(7)} A sent ${avg('A')} frames (1 = no retry), B sent ${avg('B')}, C sent ${avg('C')}, the relay sent ${avg('relayed')}`);
}
