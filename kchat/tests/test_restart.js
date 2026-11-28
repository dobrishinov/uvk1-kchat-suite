// the message number goes on after a restart: every message after a restart is shown (none taken for a repeat)
const path = require('path');
const { makeNet } = require('./net.js');
const net = makeNet(path.join(__dirname, '..', 'KChat.app'), ['LZ1AA', 'LZ2BB']); const [A, B] = net.radios;
net.all(800);
const ids = [];
for (let s = 0; s < 4; s++) {
  for (let m = 0; m < 2; m++) { net.key(A, String(2 + m + 2 * s)); net.all(1100); net.key(A, 'MENU'); net.all(9000); }   // ONE: the ACK may take up to ~6 s, and a message waits for it
  net.key(A, 'EXIT'); net.all(500); A.launch(0); net.all(1500);
}
const rx = B.logs.filter((l) => /received/.test(l) && !/spoilt/.test(l)).length;

console.log(rx === 8 ? 'PASS:' : 'FAIL:', 'A sent 8 messages over 4 sessions; B received', rx, 'frames, A', A.error || 'ok');
