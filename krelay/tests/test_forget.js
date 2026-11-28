// The relay is switched off: KChat and KLink must forget it after 5 minutes without a relayed frame.
// 6 KChat (all in reach) + a KLink + KRelay. A message to everyone (ALL) with the relay on, then the
// relay off: at once (it is still remembered: 17 s) and after 6 minutes (forgotten: 13.5 s, no
// asking again). KLink: its PING ALL wait the same way.
//   node tests/test_forget.js
const path = require('path');
const { makeNet } = require('./net.js');
const K = process.env.KCHAT || path.join(__dirname, '..', '..', 'kchat', 'KChat.app');
const L = process.env.KLINK || path.join(__dirname, '..', '..', 'klink', 'KLink.app');
const R = process.env.KRELAY || path.join(__dirname, '..', 'KRelay.app');
let fail = 0; const check = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const calls = ['LZ1AA', 'LZ2BB', 'LZ3CC', 'LZ4DD', 'LZ5EE', 'LZ6FF'];
const net = makeNet([K, K, K, K, K, K, L, R], [...calls, 'LZ8LA', 'LZ0RL'], { seed: 5 });
const S = net.radios.slice(0, 6), P = net.radios[6], RL = net.radios[7], A = S[0];
net.all(800);
for (const r of S) for (const k of ['MENU', 'DOWN', 'MENU', 'EXIT']) net.key(r, k);   // GROUP DELIVERY ALL
for (const r of S.slice(1)) { net.key(r, '2'); net.all(1100); net.key(r, 'MENU'); net.all(19000); }   // A hears them all
const sent = (r) => r.logs.filter((x) => /sent/.test(x)).length;
const le = (b) => b.reduce((v, y, k) => v + y * 2 ** (8 * k), 0);
const kchatRelay = (r) => { const st = le(Array.from(r.mem.read(Number(process.env.GADDR || 0x20001274), 4))); return r.mem.read(st + 27, 1)[0]; };   // KChat 3.2: g.relay
const klinkRelay = () => { const st = le(Array.from(P.mem.read(Number(process.env.KLG || 0x20001158), 4))); return P.mem.read(st + 88, 1)[0]; };    // KLink 2.0: g.relay[0]
S[5].mode = 'off';                                                   // one station gone: ALL waits its whole window
let texts = 0; { const f = A.env.air.fsk; A.env.air.fsk = (q) => { if (((q.words[1] & 255) & 15) === 1) texts++; f(q); }; }   // A's messages only (not its ACKs)
// A sends to everyone (ALL); count its frames for one message over 45 s: 1 = the window ended, 2 =
// it asked again (only through a relay)
const one = (key) => { const s0 = texts; net.key(A, key); net.all(1100); net.key(A, 'MENU'); net.all(45000); return texts - s0; };
const f1 = one('3');
check(kchatRelay(A) > 0 && klinkRelay() > 0, `relay on: KChat and KLink know it (${kchatRelay(A)}, ${klinkRelay()})`);
check(f1 === 2, `relay on, one station missing: A sent ${f1} times (asks once more through a relay)`);
RL.mode = 'off';                                                     // the relay switched off
const f2 = one('5');
console.log(`     relay just switched off: A sent ${f2} times (still remembered for 5 minutes)`);
net.all(6 * 60000);                                                  // 6 minutes, nothing relayed
check(kchatRelay(A) === 0 && klinkRelay() === 0, `6 minutes later: both forgot it (${kchatRelay(A)}, ${klinkRelay()})`);
const f3 = one('7');
check(f3 === 1, `6 minutes later: A sent ${f3} time (no asking again without a relay)`);
check(!A.error && !P.error && !RL.error, 'no fault');
console.log(fail ? fail + ' FAILED' : 'PASS');
