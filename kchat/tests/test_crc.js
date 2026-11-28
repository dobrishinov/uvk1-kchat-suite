// The modem's CRC flag is wrong for any frame but the 72-byte one (as on real radios): KChat
// 1.4 sends 72-byte frames and uses it (0.1-0.96 sent 48-byte frames and showed nothing).
const path = require('path');
const { makeNet } = require('./net.js');
const net = makeNet(path.join(__dirname, '..', 'KChat.app'), ['LZ1AA', 'LZ2BB']);
const [A, B] = net.radios;
net.all(800);
net.key(A, '2'); net.all(1100); net.key(A, 'MENU'); net.all(8000);
const shown = B.lcd.slice(128 + 9, 128 + 60).some((b) => b);
const acked = A.logs.filter((l) => /received/.test(l)).length;
console.log(shown && acked ? 'PASS: received and acknowledged' : `FAIL: shown ${shown}, ACK frames ${acked}`);
