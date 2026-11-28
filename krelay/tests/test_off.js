// GROUP DELIVERY OFF through the relay (no answers, the message sent REPEATS times): did every
// station get each message, and how many copies did the relay put out. KCHAT= / KRELAY= for others.
//   node tests/test_off.js [repeats 1-3]   (SLOT=2: the relay on SLOT 2)
const path = require('path');
const { makeNet } = require('./net.js');
const K = process.env.KCHAT || path.join(__dirname, '..', '..', 'kchat', 'KChat.app'), R = process.env.KRELAY || path.join(__dirname, '..', 'KRelay.app');
const G = Number(process.env.GADDR || 0x20001274), reps = Number(process.argv[2] || 3);
let got = 0, want = 0, copies = 0, msgs = 0;
for (let seed = 1; seed <= 4; seed++) {
  const side = { LZ1AA: 'L', LZ3CC: 'L', LZ2BB: 'R', LZ4DD: 'R' };
  const hears = (f, t) => f === 'LZ0RL' || t === 'LZ0RL' || side[f] === side[t];
  const net = makeNet([K, R, K, K, K], ['LZ1AA', 'LZ0RL', 'LZ2BB', 'LZ3CC', 'LZ4DD'], { seed, hears });
  const [A, RL, ...S] = net.radios; net.all(800);
  if (process.env.SLOT === '2') for (const k of ['F', 'MENU', 'DOWN', 'MENU', 'EXIT', 'F']) net.key(RL, k);   // the relay on SLOT 2
  // A: GROUP DELIVERY OFF (two presses), REPEATS to `reps` (from 1)
  for (const k of ['MENU', 'DOWN', 'MENU', 'MENU', 'DOWN']) net.key(A, k);
  for (let i = 1; i < reps; i++) net.key(A, 'MENU');
  net.key(A, 'EXIT'); net.all(300);
  const r0 = RL.logs.filter((l) => /sent/.test(l)).length;
  for (let m = 0; m < 5; m++) { net.key(A, String(2 + m)); net.all(1100); net.key(A, 'MENU'); net.all(19000); msgs++; }
  copies += RL.logs.filter((l) => /sent/.test(l)).length - r0;
  for (const B of S) {
    const rd = (a, n) => Array.from(B.mem.read(a, n)); const le = (b) => b.reduce((s, x, i) => s + x * 2 ** (8 * i), 0);
    const st = le(rd(G, 4)), n = rd(st, 1)[0], big = le(rd(st + 40, 4));
    let k = 0; for (let i = 0; i < n; i++) { const h = rd(big + i * 49, 9); if (h[0] === 0 && String.fromCharCode(...h.slice(3, 8)) === 'LZ1AA') k++; }
    got += k; want += 5;
  }
}
console.log(`OFF, ${reps} repeat(s), SLOT ${process.env.SLOT || 1}: every station got ${got} of ${want} messages (${Math.round(100 * got / want)}%), the relay sent ${(copies / msgs).toFixed(1)} copies per message`);
