// Delivery statistics: A sends M messages to everyone, N-1 radios listen.
//   node tests/test_ack_stats.js 6 10
// A sends M messages to everyone; N-1 radios listen. How many are acknowledged, at which try?
const { makeNet } = require('./net.js');
const N = Number(process.argv[2] || 4), M = Number(process.argv[3] || 8), direct = process.argv[4] === 'one';
const net = makeNet(require('path').join(__dirname, '..', 'KChat.app'), ['LZ1AA', 'LZ2BB', 'LZ3CC', 'LZ4DD', 'LZ5EE', 'LZ6FF', 'LZ7GG', 'LZ8HH'].slice(0, N));
const [A] = net.radios;
net.all(800);
for (let m = 0; m < M; m++) { net.key(A, '2'); net.all(1100); net.key(A, 'MENU'); net.all(16000); }
const sent = A.logs.filter((l) => /sent on/.test(l)).length;
const col = net.radios.reduce((s, r) => s + r.logs.filter((l) => /collision/.test(l)).length, 0);
const acks = A.logs.filter((l) => /received/.test(l) && !/spoilt/.test(l)).length;
console.log(`${N - 1} listeners, ${M} messages: A transmitted ${sent} frames (${sent - M} retries), A received ${acks} ACK frames clean, collisions seen ${col}`);
