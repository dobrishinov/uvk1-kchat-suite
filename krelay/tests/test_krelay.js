// KRelay's own checks and screens: relays through, its settings, LOW BAT, TX LIMIT, OFF, the
// stations list, the callsign screen, random keys. Screens in krelay_screens.json.
const path = require('path'), fs = require('fs');
const { makeNet } = require('./net.js');
const K = path.join(__dirname, '..', '..', 'kchat', 'KChat.app'), R = path.join(__dirname, '..', 'KRelay.app');
const apart = (f, t) => !((f === 'LZ1AA' && t === 'LZ2BB') || (f === 'LZ2BB' && t === 'LZ1AA'));
let fail = 0; const check = (ok, w) => { console.log((ok ? 'ok   ' : 'FAIL ') + w); if (!ok) fail++; };
const shots = []; const shot = (r, l) => shots.push({ group: '', l, lcd: Array.from(r.lcd) });
const sent = (r) => r.logs.filter((l) => /sent/.test(l)).length;
const got = (r) => r.logs.filter((l) => /received/.test(l) && !/spoilt|not read/.test(l)).length;

const net = makeNet([K, R, K], ['LZ1AA', 'LZ0RL', 'LZ2BB'], { seed: 5, hears: apart });
const [A, RL, B] = net.radios; net.all(800);
shot(RL, 'KRelay: just started');
const b0 = got(B);
net.key(A, '2'); net.all(1100); net.key(A, 'MENU'); net.all(12000);
check(got(B) > b0, 'A to everyone: B (out of A\'s reach) got it through the relay');
check(got(A) >= 1, 'B\'s ACK came back to A through the relay');
net.key(B, '3'); net.all(1100); net.key(B, 'MENU'); net.all(12000);
shot(RL, 'Main: the counts and the last frames relayed');
net.key(RL, 'MENU'); net.all(300); shot(RL, 'STATIONS: whom it relays for');
net.key(RL, 'EXIT'); net.key(RL, 'F'); net.all(200); shot(RL, '[F] SETTINGS');
net.key(RL, 'MENU'); net.all(300); shot(RL, 'Settings');
for (let i = 0; i < 5; i++) net.key(RL, 'DOWN'); net.all(200); shot(RL, 'Settings: the statistics');
for (let i = 0; i < 5; i++) net.key(RL, 'UP');
net.key(RL, 'DOWN'); net.key(RL, 'MENU'); net.key(RL, 'MENU'); net.all(200); shot(RL, 'RELAY: OFF');
net.key(RL, 'EXIT'); net.all(300);
let r0 = sent(RL); net.key(A, '4'); net.all(1100); net.key(A, 'MENU'); net.all(9000);
check(sent(RL) === r0, 'RELAY OFF: nothing relayed');
shot(RL, 'OFF on the status line');
net.key(RL, 'MENU'); net.key(RL, 'DOWN'); net.key(RL, 'MENU'); net.key(RL, 'EXIT');   // OFF -> SLOT 1
// LOW BAT: MIN BATTERY 40 %, the battery at 30 %
net.key(RL, 'MENU'); net.key(RL, 'DOWN'); net.key(RL, 'DOWN'); for (let i = 0; i < 3; i++) net.key(RL, 'MENU'); net.key(RL, 'EXIT');
RL.setBattery(7.35); net.all(1500);
r0 = sent(RL); net.key(A, '5'); net.all(1100); net.key(A, 'MENU'); net.all(9000);
check(sent(RL) === r0, 'LOW BAT: nothing relayed');
shot(RL, 'LOW BAT on the status line');
RL.setBattery(8.0); net.all(1500);
r0 = sent(RL); net.key(A, '6'); net.all(1100); net.key(A, 'MENU'); net.all(9000);
check(sent(RL) > r0, 'the battery back up: relaying again');
// TX LIMIT 20 %: many frames in a minute, the relay stops at its share
net.key(RL, 'MENU'); net.key(RL, 'DOWN'); net.key(RL, 'DOWN'); net.key(RL, 'DOWN'); net.key(RL, 'MENU'); net.key(RL, 'EXIT');
net.key(A, 'MENU'); net.key(A, 'DOWN'); net.key(A, 'DOWN'); net.key(A, 'MENU'); net.key(A, 'MENU'); net.key(A, 'EXIT');   // A: OFF, no waits
const t0 = RL.T; r0 = sent(RL);
for (let m = 0; m < 40 && RL.T - t0 < 55000; m++) { net.key(A, String(2 + m % 8)); net.all(900); net.key(A, 'MENU'); net.all(400); }
const ms = RL.logs.filter((l) => parseFloat(l) * 1000 > t0 && /sent/.test(l)).length * 567;
shot(RL, 'TX LIMIT 20%: stopped for the rest of the minute');
check(ms <= 0.2 * 60000 + 600, `TX LIMIT 20%: ${(ms / 1000).toFixed(1)} s on the air in a minute (12 s allowed)`);
// the callsign screen
net.all(65000); net.key(RL, 'MENU'); net.all(200); net.key(RL, 'MENU'); net.all(300); shot(RL, 'CALLSIGN'); net.key(RL, 'EXIT'); net.key(RL, 'EXIT');
// random keys on the relay while traffic goes on
const KEYS = ['0', '2', '5', 'MENU', 'UP', 'DOWN', 'EXIT', 'F', 'STAR', 'MENU'];
let seed = 3; const rnd = (n) => { seed = (seed * 1103515245 + 12345) >>> 0; return (seed >>> 8) % n; };
for (let i = 0; i < 300; i++) { const k = KEYS[rnd(KEYS.length)]; net.key(RL, k === 'EXIT' && rnd(3) ? 'F' : k, 60); if (RL.mode !== 'app') { RL.launch(0); net.all(300); } if (i % 25 === 0) { net.key(B, '2'); net.all(900); net.key(B, 'MENU'); } }
check(!RL.error && !A.error && !B.error, 'random keys on the relay with traffic: no fault');
fs.writeFileSync(path.join(__dirname, '..', 'krelay_screens.json'), JSON.stringify(shots));
console.log(fail ? fail + ' FAILED' : 'PASS');
