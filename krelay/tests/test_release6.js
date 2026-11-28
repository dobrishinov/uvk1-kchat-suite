// Release 6 (KChat 3.4, KLink 2.3, KRelay 1.4): what the final check of release 5 found, each as a test.
//   node tests/test_release6.js      (GADDR / KLG / KRG: the apps' state addresses, as tools/ci.sh sets them)
// Needs the bench v26 or later (apps start where the firmware starts them; the power switch).
const path = require('path');
const { makeNet } = require('./net.js');
const D = path.join(__dirname, '..', '..');
const K = process.env.KCHAT || path.join(D, 'kchat', 'KChat.app'), L = process.env.KLINK || path.join(D, 'klink', 'KLink.app'), R = process.env.KRELAY || path.join(D, 'krelay', 'KRelay.app');
const KG = Number(process.env.GADDR || 0x20001274), LG = Number(process.env.KLG || 0x20001158), RG = Number(process.env.KRG || 0x20000fe8);
let fail = 0; const check = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
const le = (b) => b.reduce((v, y, k) => v + y * 2 ** (8 * k), 0);
const ptr = (r, G) => le(Array.from(r.mem.read(G, 4)));
function tap(net) { const log = [];
  for (const r of net.radios) { const f = r.env.air.fsk; r.env.air.fsk = (p) => { const b = []; for (const x of p.words) b.push(x & 255, x >> 8);
    log.push({ radio: r.name, type: b[2] & 15, fl: b[2] & 0xF0, id: b[3], dst: String.fromCharCode(...b.slice(10, 16)).replace(/\0/g, '') }); f(p); }; }
  return log; }
const say = (net, r, k = '4') => { net.key(r, k, 60); net.all(1100); net.key(r, 'MENU'); };
const hist = (r) => { const st = ptr(r, KG), n = r.mem.read(st, 1)[0], big = le(Array.from(r.mem.read(st + 40, 4))), o = [];
  for (let i = 0; i < n; i++) { const m = Array.from(r.mem.read(big + i * 49, 9)); o.push({ st: m[0], id: m[1], who: String.fromCharCode(...m.slice(3, 9)).replace(/\0/g, '') }); } return o; };
const cycle = (net, r) => { const j = r.powerCycle(); if (j) r.resumeLaunch(j); else r.launch(0); net.all(1500); };

// 1. the stack, started where the firmware starts an app (from the Apps menu): 240 bytes or more left
for (const [name, app] of [['KChat', K], ['KLink', L], ['KRelay', R]]) {
  const net = makeNet([app, K, K, L], ['LZ0XX', 'LZ2BB', 'LZ3CC', 'LZ9LA'], { seed: 2 }); const [X, B, , P] = net.radios; net.all(1500);
  say(net, B, '2'); net.all(9000); net.key(P, 'MENU'); net.all(17000);
  if (name === 'KChat') { for (const k of ['UP', 'MENU', 'EXIT', 'EXIT']) net.key(X, k); say(net, X, '3'); net.all(9000); }
  if (name === 'KLink') { net.key(X, 'MENU'); net.all(17000); for (const k of ['F', 'F', 'MENU', 'EXIT']) net.key(X, k); }
  if (name === 'KRelay') { for (const k of ['MENU', 'EXIT']) net.key(X, k); }
  for (const k of [...(name === 'KChat' ? ['MENU'] : name === 'KLink' ? ['F', 'MENU'] : ['F', 'MENU']), 'DOWN', 'DOWN', 'DOWN', 'DOWN', 'DOWN', 'UP', 'UP', 'UP', 'UP', 'UP', 'MENU', 'EXIT', 'EXIT']) { net.key(X, k); net.all(200); }
  const left = X.minSp - X.ramEnd;
  check(!X.error && left >= 240, `${name}: ${left} bytes of stack left at its deepest (240 or more), ${X.error || 'no fault'}`);
}
// 2. KRelay keeps quiet when the radio does not allow transmitting
{ const hears = (f, t) => f === 'LZ0RL' || t === 'LZ0RL';
  const net = makeNet([K, R, K], ['LZ1AA', 'LZ0RL', 'LZ2BB'], { seed: 1, hears }); const log = tap(net); net.radios[1].env.txAllowed = () => false;
  net.all(1500); say(net, net.radios[0]); net.all(12000);
  check(log.filter((f) => f.radio === 'LZ0RL').length === 0, 'KRelay, transmitting not allowed: nothing sent'); }
// 3. a radio waiting at the callsign prompt sends nothing, and the others' ONE reports are right
for (const [name, app] of [['KChat', K], ['KLink', L], ['KRelay', R]]) {
  const net = makeNet([K, app, K, K, L], ['LZ1AA', ' ', 'LZ2BB', 'LZ3CC', 'LZ9LA'], { seed: 4 }); const [A, , B, C, P] = net.radios; const log = tap(net);
  net.all(1500); say(net, B, '2'); net.all(9000); say(net, C, '3'); net.all(9000);
  say(net, A); net.all(26000); net.key(P, 'MENU'); net.all(17000);
  const m = hist(A).filter((x) => x.st !== 0).pop();
  check(log.filter((f) => f.radio === ' ').length === 0 && m.st === 2, `${name} at the callsign prompt: it sent nothing, A's message shown delivered`);
}
// 4. the callsign field: the same keys in the three apps, no space, MENU on an empty field stays
{ const rows = {};
  for (const [name, app, G, oLine, oLen] of [['KChat', K, KG, 90, 10], ['KLink', L, LG, 32, 8], ['KRelay', R, RG, 33, 7]]) {
    const net = makeNet([app], [' '], { seed: 1 }); const [X] = net.radios; net.all(1500);
    const line = () => { const st = ptr(X, G), n = X.mem.read(st + oLen, 1)[0]; return String.fromCharCode(...Array.from(X.mem.read(st + oLine, n))); };
    net.key(X, 'MENU'); net.all(500);                                  // empty: nothing happens
    let s = '';
    for (const k of ['0', '1']) { let seq = '';
      for (let n = 1; n <= 9; n++) { net.key(X, k, 50); net.all(60); const c = line().slice(-1); if (n > 1 && c === seq[0] && seq.length > 1) break; seq += c; }
      s += seq + ' '; net.all(1300); while (line().length) { net.key(X, 'F', 50); net.all(1200); } }
    net.key(X, '5', 50); net.all(1300); const stays = line() === 'J';
    rows[name] = s.trim(); check(stays, `${name}: MENU on the empty callsign field does nothing (still the field)`); }
  check(rows.KChat === '@#~0 .,?!/-1' && rows.KLink === rows.KChat && rows.KRelay === rows.KChat, `the callsign's keys 0 and 1 the same in the three apps, no space: ${JSON.stringify(rows)}`); }
// 5. KChat: a callsign entered is kept when the radio is switched off at once (no message, no EXIT)
{ const net = makeNet([K], [' '], { seed: 1 }); const [X] = net.radios; net.all(1500);
  net.key(X, '5', 60); net.all(1200); net.key(X, 'MENU'); net.all(2500); cycle(net, X);
  const me = String.fromCharCode(...Array.from(X.mem.read(ptr(X, KG) + 76, 6))).replace(/\0/g, '');
  check(me === 'J', `KChat: the callsign is saved as it is entered ("${me}" after a switch-off)`); }
// 6. KChat: message numbers after a switch-off in a long run (the firmware's journal holds about 25 changes a
//    run: imitated here) - the next messages are new for the others
{ const net = makeNet([K, K], ['LZ1AA', 'LZ2BB'], { seed: 1 }); const [A] = net.radios; const log = tap(net); net.all(1500);
  let logs = 0; const jt = A.journalTick.bind(A);
  A.journalTick = function () { const before = this.app && this.app.journal; jt(); if (this.app && this.app.journal !== before && ++logs > 25) { this.app.journal = before; if (this.resume) this.resume.cfg = before; } };
  for (let i = 0; i < 30; i++) { net.key(A, String(2 + (i % 8)), 60); net.all(1100); net.key(A, 'MENU'); net.all(8000); }
  const j = A.powerCycle(); if (j) A.resumeLaunch(j); else A.launch(0); net.all(3000); A.journalTick = jt;
  let shown = 0; const fresh = () => log.filter((f) => f.radio === 'LZ2BB' && f.type === 2 && (f.fl & 0x80)).length;
  for (let i = 0; i < 6; i++) { const n0 = fresh(); net.key(A, String(2 + i), 60); net.all(1100); net.key(A, 'MENU'); net.all(8000); if (fresh() > n0) shown++; }
  check(shown === 6 && logs <= 4, `KChat: 30 messages logged its settings ${logs} time(s); after a switch-off the next 6 are shown as new: ${shown}`); }
// 7. KLink: a station that has gone is asked on its own in three rounds, then no more; heard again, it counts again
{ const net = makeNet([L, K, K], ['LZ9LA', 'LZ1AA', 'LZ2BB'], { seed: 3 }); const [P, A, B] = net.radios; const log = tap(net); net.all(1500);
  say(net, A, '2'); net.all(9000); say(net, B, '3'); net.all(9000); net.key(P, 'MENU'); net.all(25000);
  B.mode = 'off'; const per = [];
  for (let i = 0; i < 6; i++) { const n0 = log.length; net.key(P, 'MENU'); net.all(26000); per.push(log.slice(n0).filter((f) => f.radio === 'LZ9LA' && f.type === 4 && f.dst === 'LZ2BB').length); }
  check(per.slice(0, 3).every((x) => x === 1) && per.slice(3).every((x) => x === 0), `KLink: PINGs of its own to a station that has gone, round by round: ${per.join(' ')} (three, then none)`); }
console.log(fail ? fail + ' FAILED' : 'PASS');
process.exitCode = fail ? 1 : 0;
