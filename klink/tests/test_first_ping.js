// KLink + 5 KChat, KLink has heard one station: after the first PING ALL every answering station
// has its battery and "from me" (1.0-1.2 stopped at the first PONG and dropped the rest). The
// stations are read from KLink's RAM.
const path = require('path');
const { makeNet } = require('./net.js');
const L = path.join(__dirname, '..', 'KLink.app'), K = path.join(__dirname, '..', '..', 'kchat', 'KChat.app');
const net = makeNet([L, K, K, K, K, K], ['LZ1AA', 'LZ2BB', 'LZ3CC', 'LZ4DD', 'LZ5EE', 'LZ6FF']);
const [P, ...R] = net.radios;
net.all(800);
net.key(R[0], '2'); net.all(1100); net.key(R[0], 'MENU'); net.all(16000);   // (its ACKs and any repeat over)
const t0 = P.T;
net.key(P, 'MENU'); net.all(16000);
const coll = P.logs.filter((l) => /collision/.test(l)).map((l) => parseFloat(l));
const clean = P.logs.filter((l) => parseFloat(l) * 1000 > t0 && /received/.test(l) && !/spoilt|not read/.test(l) && !coll.some((c) => Math.abs(c - parseFloat(l)) < 0.05)).length;
// the stations KLink keeps: found in its RAM (entries of 24 bytes: call, ..., battery at 12, 0xFF none)
const ram = Array.from(P.mem.read(0x20000000, 0x4000));
let best = [];
for (let a = 0; a + 24 < ram.length; a++) {
  const list = [];
  for (let e = a; e + 24 <= ram.length && ram[e] === 76 && ram[e + 1] === 90; e += 24) list.push(ram[e + 12]);
  if (list.length > best.length) best = list;
}
const seen = best.length, rows = best.filter((b) => b !== 0xFF).length;
console.log(rows >= clean ? 'PASS' : 'FAIL', `${clean} PONGs came, ${rows} of ${seen} stations have a battery`);
