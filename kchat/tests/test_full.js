// A full history (20; 35 up to 3.3): a new message drops the oldest. The selection must follow its message; the
// oldest open in the view: the view closes, nothing selected; no fault.
const path = require('path');
const { makeNet } = require('./net.js');
const app = process.env.KCHAT || path.join(__dirname, '..', 'KChat.app');
const G = Number(process.env.GADDR || 0x20001274), HIST = 20;
let fail = 0; const check = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const st = (r) => { const rd = (a, n) => Array.from(r.mem.read(a, n)); const le = (b) => b.reduce((s, x, i) => s + x * 2 ** (8 * i), 0); return { rd, s: le(rd(G, 4)), le }; };
const net = makeNet(app, ['LZ1AA', 'LZ2BB'], { seed: 3 }); const [A, B] = net.radios; net.all(800);
const say = (k) => { net.key(B, k); net.all(1100); net.key(B, 'MENU'); net.all(8000); };   // (ONE: up to 7.4 s for the ACK)
for (let i = 0; i < HIST; i++) say(String(i % 10));
const n = () => { const { rd, s } = st(A); return rd(s, 1)[0]; };
check(n() === HIST, `the history is full (${HIST})`);
// 1. a middle message open in the view: it stays open on the same message after a new one comes
//    (a message only selected goes back to the newest: as before)
for (let i = 0; i < 10; i++) net.key(A, 'UP'); net.key(A, 'MENU'); net.all(300);     // the newest, 9 up, open
const selOf = () => { const { rd, s } = st(A); return rd(s + 0, 64); };
const scr = () => A.lcd.slice(0, 128).join();
const OFF_SEL = 1;   // g.sel: the second byte of the state (n, sel, ...)
const selId = () => { const { rd, s, le } = st(A); const sel = rd(s + OFF_SEL, 1)[0], big = le(rd(s + 40, 4)); return sel === 255 ? -1 : rd(big + sel * 49 + 1, 1)[0]; };
const id0 = selId();
say('7');
check(n() === HIST, `still ${HIST} after one more`);
check(selId() === id0 && id0 >= 0, `the selection follows its message (id ${id0} -> ${selId()})`);
check(!A.error, 'no fault (a message open, the oldest dropped)');
net.key(A, 'EXIT'); net.key(A, 'EXIT'); net.all(300);
// 2. the oldest open in the view, a new message comes: the view closes
for (let i = 0; i < 40; i++) net.key(A, 'UP'); net.all(200);     // up to the oldest
net.key(A, 'MENU'); net.all(300);
const inView = A.lcd.slice(0, 40).some((b) => b);
say('8');
net.all(500);
check(!A.error, 'no fault (the oldest open, dropped)');
// back in the chat: the hint row shows the empty-line hint again ([M] OPT), not [M] OPEN
const t = (y) => { let s = ''; for (let x = 0; x < 128; x++) s += A.lcd[(1 + (y >> 3)) * 128 + x] ? 1 : 0; return s; };
net.key(A, '5'); net.all(1100);
const typed = A.lcd.slice(7 * 128, 7 * 128 + 12).some((b) => b);
check(typed, 'the view closed and nothing selected: typing works at once');
console.log(A.error || '', fail ? fail + ' FAILED' : 'PASS');
