// KChat (or KLink first) with FSK noise: a false sync every ~3 s on every radio.
//   node tests/test_noise.js            two KChat radios
//   node tests/test_noise.js ping       KLink + two KChat radios
const path = require('path');
const { makeNet } = require('./net.js');
const kchat = path.join(__dirname, '..', 'KChat.app'), klink = path.join(__dirname, '..', '..', 'klink', 'KLink.app');
const apps = process.argv[2] === 'ping' ? [klink, kchat, kchat] : [kchat, kchat], n = apps.length;
const net = makeNet(apps, ['LZ1AA', 'LZ2BB', 'LZ3CC', 'LZ4DD'].slice(0, n));
for (const r of net.radios) r.env.fskNoise = 3000;
const [A, B] = net.radios;
net.all(800);
let ok = 0, msgs = 6;
if (/KLink/.test(apps[0])) {
  for (let m = 0; m < msgs; m++) { const before = A.logs.filter((l) => /received/.test(l)).length; net.key(A, 'MENU'); net.all(20000); /* the wait and any follow-ups */ if (A.logs.filter((l) => /received/.test(l)).length > before) ok++; }
  console.log(`KLink with noise: ${ok}/${msgs} PINGs got at least one PONG`);
} else {
  for (let m = 0; m < msgs; m++) { const before = A.logs.filter((l) => /received/.test(l)).length; net.key(A, '2'); net.all(1100); net.key(A, 'MENU'); net.all(9000); if (A.logs.filter((l) => /received/.test(l)).length > before) ok++; }
  console.log(`KChat with noise: ${ok}/${msgs} messages acknowledged; noise events: ${net.radios.reduce((s, r) => s + r.logs.filter((l) => /noise/.test(l)).length, 0)}`);
}
console.log(net.radios.map((r) => r.error || 'ok').join(' '));
