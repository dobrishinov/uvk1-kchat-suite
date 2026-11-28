// KChat x3 + KLink x2 together: PINGs, PONGs, ACKs - who answers what, and nothing lost
//   node tests/test_interop.js          (KChat.app from ../kchat)
const path = require('path');
const { makeNet } = require('./net.js');
const K = path.join(__dirname, '..', '..', 'kchat', 'KChat.app'), L = path.join(__dirname, '..', 'KLink.app');
const net = makeNet([K, K, K, L, L], ['LZ1AA', 'LZ2BB', 'LZ3CC', 'LZ4DD', 'LZ5EE'], { seed: Number(process.env.SEED || 1) });   // a fixed seed: the same run every time (two ACKs in one slot would make the early stop a matter of luck)
const [A, B, C, P, Q] = net.radios;
const idle = (...rs) => { for (let t = 0; t < 25000 && rs.some((r) => r.lcd.slice(50, 88).some((b) => b)); t += 250) net.all(250); };   // WAIT and follow-ups over
let fail = 0; const check = (ok, w) => { console.log((ok ? 'ok   ' : 'FAIL ') + w); if (!ok) fail++; };
const sent = (r) => r.logs.filter((l) => /sent/.test(l)).length;
const delta = (rs, f) => { const s0 = rs.map(sent); f(); return rs.map((r, i) => sent(r) - s0[i]); };
net.all(800);
// a) KLink P: PING ALL -> the 3 KChat and KLink Q answer
let d = delta([A, B, C, Q], () => { net.key(P, 'MENU'); net.all(15000); idle(P); });
check(d.every((x) => x >= 1), 'PING ALL from KLink: KChat x3 and KLink answer (' + d.join(' ') + ')');
// b) PING one: P selects each row in turn and pings it: only that one answers, at once
for (let row = 0; row < 4; row++) {
  net.key(P, 'UP'); net.key(P, 'UP'); net.key(P, 'UP'); net.key(P, 'UP'); for (let i = 0; i < row; i++) net.key(P, 'DOWN');
  net.key(P, 'F'); net.key(P, 'MENU'); net.all(100);   // OPEN the row
  d = delta([A, B, C, Q], () => { net.key(P, 'MENU'); net.all(6000); });   // PING it, with a follow-up if its PONG was lost
  net.key(P, 'EXIT'); net.key(P, 'F'); net.key(P, 'F'); net.all(100);   // the list, back to PING ALL
  check(d.filter((x) => x > 0).length === 1, `PING one (row ${row + 1}): one station answered (${d.join(' ')})`);
}
// c) KLink Q pings everyone: P (KLink) answers too
d = delta([A, B, C, P], () => { net.key(Q, 'MENU'); net.all(15000); idle(Q); });
check(d.every((x) => x >= 1), 'PING ALL from the other KLink: KLink answers too (' + d.join(' ') + ')');
// d) KChat A writes to everyone (ONE) with KLinks around: delivered, no stray answers from the KLinks
d = delta([B, C, P, Q], () => { net.key(A, '2'); net.all(1100); net.key(A, 'MENU'); net.all(9000); });
check(d[2] === 0 && d[3] === 0, 'KChat message: the KLinks do not answer (' + d.join(' ') + ')');
check(d[0] + d[1] >= 1, 'KChat message: acknowledged by a KChat');
// e) KChat A to everyone, ALL: B and C answer; the KLinks heard by A do not hold the wait for ever
net.key(A, 'MENU'); net.key(A, 'DOWN'); net.key(A, 'MENU'); net.key(A, 'EXIT');
const t0 = A.T; net.key(A, '3'); net.all(1100); net.key(A, 'MENU');
let waitEnd = null; for (let t = 0; t < 16000; t += 100) { net.all(100); if (waitEnd === null && t > 1500 && !A.lcd.slice(50, 88).some((b) => b)) waitEnd = (A.T - t0) / 1000; }
check(waitEnd !== null && waitEnd < 15, `KChat ALL: the wait ended at ${waitEnd} s (early once B and C answered; at the window's end, 13.5 s, when their ACKs met)`);   // the KLinks are not waited for
// f) a direct message from B to a station it heard (F F: the first in its TO: list) while P pings:
//    delivered (B's history shows the check)
net.key(B, 'F'); net.key(B, 'F'); net.all(100);
net.key(B, '4'); net.all(1100); net.key(B, 'MENU'); net.key(P, 'MENU'); net.all(15000);
const G = Number(process.env.GADDR || 0x20001274), rd = (a, n) => Array.from(B.mem.read(a, n));
const le = (b) => b.reduce((s, x, i) => s + x * 2 ** (8 * i), 0), st = le(rd(G, 4)), n = rd(st, 1)[0], big = le(rd(st + 40, 4));
check(rd(big + (n - 1) * 49, 1)[0] === 2, 'a direct message among the PINGs: delivered (KChat 3.0 history)');
console.log([A, B, C, P, Q].map((r) => r.error || 'ok').join(' '), fail ? fail + ' FAILED' : 'PASS');
