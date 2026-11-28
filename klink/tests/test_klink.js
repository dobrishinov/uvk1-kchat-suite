// KLink 1.0 with three KChat 2.5 and a second KLink: the screens and the checks
// KLink with three KChat (2.5+) and a second KLink: PING ALL, PING one, the detail, settings,
// AUTO PING. Screens in klink_screens.json.
//   node tests/test_klink.js            (KChat.app from ../kchat)
const path = require('path');
const { makeNet } = require('./net.js');
const L = path.join(__dirname, '..', 'KLink.app'), K = path.join(__dirname, '..', '..', 'kchat', 'KChat.app');
const net = makeNet([L, K, K, K, L], ['LZ1AA', 'LZ2BB', 'LZ3CC', 'LZ4DD', 'LZ5EE']);
const [P, B, C, D, Q] = net.radios;
const shots = []; const shot = (r, l) => shots.push(Object.assign(Object.create(r), { name: l, lcd: Array.from(r.lcd) }));
let fail = 0; const check = (ok, w) => { console.log((ok ? 'ok   ' : 'FAIL ') + w); if (!ok) fail++; };
const clean = (r) => r.logs.filter((l) => /received/.test(l) && !/spoilt|not read/.test(l)).length;
net.all(800); shot(P, 'Start: nobody heard yet');
net.key(B, '2'); net.all(1100); net.key(B, 'MENU'); net.all(7000);
shot(P, 'Heard from the chat (only the signal to me)');
let b0 = clean(P);
net.key(P, 'MENU'); net.all(1500); shot(P, 'PING ALL: WAIT n');
net.all(13000); shot(P, 'The PONGs: battery, from me and to me');
const pongs = clean(P) - b0;
check(pongs >= 3, `PING ALL: ${pongs} answers back (KChat x3 + KLink)`);
net.key(P, 'F'); net.all(200); shot(P, '[F] OPEN');
net.key(P, 'MENU'); net.all(300);
const sentB = (r) => r.logs.filter((l) => /sent/.test(l)).length;
const s0 = [B, C, D, Q].map(sentB);
net.key(P, 'MENU'); net.all(3500); shot(P, 'PING one (from its detail): one answer at once');
const answered = [B, C, D, Q].map((r, i) => sentB(r) - s0[i]);
check(answered.reduce((a, b) => a + b) === 1, 'PING one: only that station answered (' + answered.join(' ') + ')');
shot(P, 'OPEN: the station in detail');
net.key(P, 'MENU'); net.all(3500); shot(P, 'Detail: MENU pings it');
net.key(P, 'EXIT'); net.key(P, 'F'); net.all(200); shot(P, '[F] SETTINGS');
net.key(P, 'MENU'); net.all(200); shot(P, 'Settings');
net.key(P, 'DOWN'); net.key(P, 'MENU'); net.key(P, 'MENU'); net.all(200); shot(P, 'AUTO PING 30S');
net.key(P, 'DOWN'); net.key(P, 'DOWN'); net.all(200); shot(P, 'Settings, scrolled: the statistics');
net.key(P, 'UP'); net.key(P, 'UP'); net.key(P, 'UP'); net.key(P, 'MENU'); net.all(200); shot(P, 'CALLSIGN: [M] APPLY CALLSIGN');
net.key(P, 'EXIT'); net.key(P, 'EXIT'); net.all(2000); shot(P, 'AUTO PING on: AUTO P n');
const a0 = sentB(P); net.all(32000); shot(P, 'AUTO PING: [AP] WAIT n or AUTO P n');
check(sentB(P) - a0 >= 1, 'AUTO PING sent by itself (' + (sentB(P) - a0) + ' in 32 s)');
require('fs').writeFileSync(path.join(__dirname, '..', 'klink_screens.json'), JSON.stringify(shots.map((s) => ({ group: 'KLink', l: s.name, lcd: s.lcd }))));
console.log([P, B, C, D, Q].map((r) => r.error || 'ok').join(' '), fail ? fail + ' FAILED' : 'PASS');
