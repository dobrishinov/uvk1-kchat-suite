// A one-way link: X hears A, A does not hear X (X has less power); the relay hears both. Every
// answer X marks "heard directly" is skipped by the relay, so A must get it through the relay when
// it asks again (KChat 3.1 marks only the first ACK). Direct, ONE and ALL; delivered, and on which try.
//   node tests/test_asym.js   (KCHAT=, KRELAY= for other builds; SLOT=2: the relay on SLOT 2)
const path = require('path');
const { makeNet } = require('./net.js');
const K = process.env.KCHAT || path.join(__dirname, '..', '..', 'kchat', 'KChat.app'), R = process.env.KRELAY || path.join(__dirname, '..', 'KRelay.app');
const G = Number(process.env.GADDR || 0x20001274);
let fail = 0;
for (const mode of ['direct', 'ONE', 'ALL']) for (const seed of [1, 2, 3]) {
  const hears = (f, t) => !(f === 'LZ2XX' && t === 'LZ1AA');      // everyone hears everyone, but A never hears X
  const net = makeNet([K, R, K], ['LZ1AA', 'LZ0RL', 'LZ2XX'], { seed, hears });
  const [A, RL, X] = net.radios; net.all(800);
  if (process.env.SLOT === '2') for (const k of ['F', 'MENU', 'DOWN', 'MENU', 'EXIT', 'F']) net.key(RL, k);   // the relay on SLOT 2
  net.key(X, '2'); net.all(1100); net.key(X, 'MENU'); net.all(9000);  // A hears X's message through the relay (X in its list)
  if (mode === 'ALL') for (const k of ['MENU', 'DOWN', 'MENU', 'EXIT']) net.key(A, k);
  if (mode === 'direct') { net.key(A, 'F'); net.key(A, 'F'); net.all(200); }   // TO: LZ2XX
  const s0 = A.logs.filter((l) => /sent/.test(l)).length;
  net.key(A, '4'); net.all(1100); net.key(A, 'MENU'); net.all(40000);
  const rd = (a, n) => Array.from(A.mem.read(a, n)); const le = (b) => b.reduce((s, x, i) => s + x * 2 ** (8 * i), 0);
  const st = le(rd(G, 4)), n = rd(st, 1)[0], big = le(rd(st + 40, 4)); const m = rd(big + (n - 1) * 49, 3);
  const tries = A.logs.filter((l) => /sent/.test(l)).length - s0;
  const ok = m[0] === 2;   // S_ACK
  if (!ok) fail++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${mode.padEnd(6)} seed ${seed}: ${ok ? 'delivered' : 'NOT delivered (state ' + m[0] + ')'}, A sent ${tries} time(s), acks ${m[2]}`);
}
console.log(fail ? fail + ' FAILED' : 'PASS');
