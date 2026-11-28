// Messages to everyone and to one station between N radios; screens to kchat_<n>.png.
//   node tests/test_net.js 3        node tests/test_net.js 3 one
const path = require('path');
const { makeNet, savePng } = require('./net.js');
const n = Number(process.argv[2] || 2), toOne = process.argv[3] === 'one';
const net = makeNet(path.join(__dirname, '..', 'KChat.app'), ['LZ1AA', 'LZ2BB', 'LZ3CC', 'LZ4DD', 'LZ5EE', 'LZ6FF'].slice(0, n));
const [A, B] = net.radios;
net.all(800);
net.key(B, '4'); net.key(B, '4', 80); net.all(1100); net.key(B, '4'); net.key(B, '4'); net.key(B, '4'); net.all(1100); net.key(B, 'MENU');   // "HI"
net.all(10000);
if (toOne) { net.key(A, 'F'); net.key(A, 'F'); }               // TO: ALL -> ? -> the first heard station
for (const k of ['2', '2', '2']) net.key(A, k, 60); net.all(1100); net.key(A, '0'); net.all(1100); net.key(A, '7'); net.all(1100); net.key(A, 'MENU');   // "C P"
net.all(9000);
for (const r of net.radios) console.log(r.name.padEnd(6), r.mode, r.error || '', '|', r.logs.filter((l) => /fsk/.test(l)).length, 'FSK events');
savePng(net.radios, path.join(process.cwd(), `kchat_${n}${toOne ? 'one' : 'all'}.png`));
