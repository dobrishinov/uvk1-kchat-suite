// LEDs: red while sending, green while a frame comes in, a blink while unread.
const { makeNet } = require('./net.js');
const net = makeNet(require('path').join(__dirname, '..', 'KChat.app'), ['LZ1AA', 'LZ2BB']);
const [A, B] = net.radios;
net.all(800);
net.key(B, '2'); net.all(1100); B.key = 10;                     // B presses MENU: sends
let redB = 0, greenA = 0, blinkA = 0, samples = 0;
for (let t = 0; t < 900; t += 5) { net.all(5); if (t === 100) B.key = 19; if ((B.regs[0x33] & 1) && B.tx.carrier) redB++; if (A.led) greenA++; }
for (let t = 0; t < 6000; t += 10) { net.all(10); samples++; if (A.led) blinkA++; }
console.log('B red LED while sending:', redB > 0 ? 'on (' + redB * 5 + ' ms)' : 'off');
console.log('A green LED during the frame:', greenA * 5, 'ms; blinking while unread:', blinkA, 'of', samples, 'samples on');
A.key = 11; net.all(100); A.key = 19; net.all(3000);
let after = 0; for (let t = 0; t < 3000; t += 10) { net.all(10); if (A.led) after++; }
console.log('after a key (read):', after, 'samples on');
