// A message arrives while another is open in the message view (0.1-0.4: read8 fault).
const path = require('path');
const { makeNet } = require('./net.js');
const net = makeNet(path.join(__dirname, '..', 'KChat.app'), ['LZ1AA', 'LZ2BB']);
const [A, B] = net.radios;
net.all(800);
net.key(B, '2'); net.all(1100); net.key(B, 'MENU'); net.all(7000);
net.key(A, 'UP'); net.key(A, 'MENU');                                  // A opens it
net.key(B, '3'); net.all(1100); net.key(B, 'MENU'); net.all(7000);    // a second one arrives
console.log(A.mode === 'app' && !A.error ? 'PASS: no fault, the view stays open' : 'FAIL: ' + A.error);
