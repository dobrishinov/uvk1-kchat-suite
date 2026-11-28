// Two KLinks switched to AUTO PING at the same moment: their PINGs must not stay in step.
// two KLinks on AUTO PING 15S switched on at the same moment: do their PINGs keep meeting?
const path = require('path');
const { makeNet } = require('./net.js');
const app = path.join(__dirname, '..', 'KLink.app');
const net = makeNet([app, app, path.join(__dirname, '..', '..', 'kchat', 'KChat.app')], ['LZ1AA', 'LZ2AA', 'LZ3BB']);
const [P, Q, B] = net.radios; net.all(800);
for (const r of [P, Q]) { net.key(r, 'F'); net.key(r, 'F'); net.key(r, 'F'); net.key(r, 'MENU'); net.key(r, 'DOWN'); net.key(r, 'MENU'); }
P.key = 10; Q.key = 10; net.all(120); P.key = 19; Q.key = 19;      // AUTO PING on, both at once
net.key(P, 'EXIT'); net.key(Q, 'EXIT');
const b0 = B.logs.filter((l) => /sent/.test(l)).length;
net.all(150000);
const answers = B.logs.filter((l) => /sent/.test(l)).length - b0;
const pings = [P, Q].map((r) => r.logs.filter((l) => /sent/.test(l)).length);
console.log(app.split('/').pop(), `in 150 s: PINGs sent ${pings.join(' + ')}, the KChat answered ${answers}`);
