// The settings: 6 items and the scroll, ANSWER PINGS off (silent), ORDER first heard (the rows stay),
// both kept over a restart. Screens in klink_settings.json.
const path = require('path');
const { makeNet } = require('./net.js');
const K = path.join(__dirname, '..', '..', 'kchat', 'KChat.app'), L = path.join(__dirname, '..', 'KLink.app');
const shots = []; const shot = (r, l) => shots.push({ group: '', l, lcd: Array.from(r.lcd) });
let fail = 0; const check = (ok, w) => { console.log((ok ? 'ok   ' : 'FAIL ') + w); if (!ok) fail++; };
const sent = (r) => r.logs.filter((l) => /sent/.test(l)).length;
const net = makeNet([L, L, K, K, K], ['LZ1AA', 'LZ2AA', 'LZ3BB', 'LZ4BB', 'LZ5BB'], process.env.SEED ? { seed: Number(process.env.SEED) } : {});   // SEED=n: the same run every time
const [P, Q, A, B, C] = net.radios; net.all(800);
net.key(P, 'F'); net.key(P, 'F'); net.key(P, 'F'); net.key(P, 'MENU'); net.all(200); shot(P, 'Settings: 6 items');
for (let i = 0; i < 4; i++) net.key(P, 'DOWN'); net.all(200); shot(P, 'ORDER selected: the statistics scroll in');
net.key(P, 'DOWN'); net.all(200); shot(P, 'CLEAR LIST');
net.key(P, 'UP'); net.key(P, 'MENU'); net.all(200); shot(P, 'ORDER: FIRST HEARD');
net.key(P, 'UP'); net.key(P, 'UP'); net.key(P, 'MENU'); net.all(200); shot(P, 'ANSWER PINGS: OFF');
net.key(P, 'EXIT');
// ANSWER PINGS off: Q pings everyone, P does not answer, the KChat do
let s0 = [P, A, B, C].map(sent);
net.key(Q, 'MENU'); net.all(20000);
const d = [P, A, B, C].map((r, i) => sent(r) - s0[i]);
check(d[0] === 0 && d[1] >= 1, 'ANSWER PINGS off: this KLink is silent, the KChat answer (' + d.join(' ') + ')');
// ORDER first heard: the list stays as heard first, whoever talks
for (const r of [C, A, B]) { net.key(r, '2'); net.all(1100); net.key(r, 'MENU'); net.all(7000); }
const rows = () => [0, 1, 2, 3].map((k) => { const y = k * 8 + 13; return Array.from(P.lcd.slice((1 + (y >> 3)) * 128 + 2, (1 + (y >> 3)) * 128 + 26)).join(','); });
const before = rows(); shot(P, 'FIRST HEARD: the list after three talk');
net.key(A, '3'); net.all(1100); net.key(A, 'MENU'); net.all(7000); net.key(C, '4'); net.all(1100); net.key(C, 'MENU'); net.all(7000);
const after = rows(); shot(P, '... and after two more: the same order');
check(before.join('|') === after.join('|'), 'ORDER first heard: the rows did not move');
// settings kept over a restart (not AUTO PING)
net.key(P, 'EXIT'); net.all(400); P.launch(0); net.all(1200);
net.key(P, 'F'); net.key(P, 'F'); net.key(P, 'F'); net.key(P, 'MENU'); net.all(200); shot(P, 'After a restart: ANSWER OFF, ORDER FIRST kept');
require('fs').writeFileSync(path.join(__dirname, '..', 'klink_settings.json'), JSON.stringify(shots));
console.log([P, Q, A, B, C].map((r) => r.error || 'ok').join(' '), fail ? fail + ' FAILED' : 'PASS');
