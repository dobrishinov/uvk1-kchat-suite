// Settings: GROUP DELIVERY ALL (counted), OFF with 3 repeats, CLEAR CHAT.
const { makeNet } = require('./net.js');
const net = makeNet(require('path').join(__dirname, '..', 'KChat.app'), ['LZ1AA', 'LZ2BB', 'LZ3CC', 'LZ4DD']);
const [A, B, C, D] = net.radios;
const shots = []; const shot = (r, l) => shots.push({ l, lcd: Array.from(r.lcd) });
const sent = (r) => r.logs.filter((x) => /sent on/.test(x)).length;
net.all(800);
net.key(A, 'MENU'); shot(A, 'Settings (MENU on an empty line)');
net.key(A, 'DOWN'); net.key(A, 'MENU'); shot(A, 'DELIVERY (ALL): ALL');   // CALLSIGN is first; ONE -> ALL
net.key(A, 'EXIT');
let s0 = sent(A);
net.key(A, '2'); net.all(1100); net.key(A, 'MENU'); net.all(15000);                    // ALL: 16 slots, up to 13.5 s
const okAll = sent(B) === 1 && sent(C) === 1 && sent(D) === 1;
console.log('ALL mode: A sent', sent(A) - s0, 'frame(s); B,C,D sent', sent(B), sent(C), sent(D), okAll ? '- ok' : '- FAIL (each must answer once)');
net.key(A, 'UP'); net.key(A, 'MENU'); shot(A, 'ACK from all: who + how many more'); net.key(A, 'EXIT'); net.key(A, 'EXIT');
// OFF with 3 repeats
net.key(A, 'MENU'); net.key(A, 'DOWN'); net.key(A, 'MENU');     // the settings open at the top: DELIVERY, ALL -> OFF
net.key(A, 'DOWN'); net.key(A, 'MENU'); net.key(A, 'MENU');     // REPEATS (no longer DISABLED) 1 -> 2 -> 3
shot(A, 'OFF, 3 repeats'); net.key(A, 'EXIT');
s0 = sent(A); const sb = sent(B);
net.key(A, '3'); net.all(1100); net.key(A, 'MENU'); net.all(1500); shot(A, 'Sending without ACK: 2/3');
net.all(6000); shot(A, 'Sent 3 times (-)');
const okOff = sent(A) - s0 === 3 && sent(B) - sb === 0;
console.log('OFF x3: A sent', sent(A) - s0, 'frames; B answered', sent(B) - sb, okOff ? '- ok' : '- FAIL (3 frames, no answer)');
// CLEAR CHAT (the last item): the history empty
net.key(A, 'MENU'); for (let k = 0; k < 5; k++) net.key(A, 'DOWN'); net.key(A, 'MENU'); net.key(A, 'EXIT'); net.all(300);
let rows = false; for (let pg = 1; pg < 6; pg++) for (let x = 8; x < 128; x++) if (A.lcd[pg * 128 + x]) rows = true;   // the history's text (x 8+)
shot(A, 'After CLEAR CHAT: the history empty');
console.log('CLEAR CHAT:', rows ? 'history still shown - FAIL' : 'history empty - ok');
net.key(A, 'EXIT'); net.all(800);
console.log('A after EXIT:', A.mode, A.mode === 'menu' ? '- ok' : '- FAIL');
console.log(A.error || '', B.error || '', 'LED log:', A.logs.filter((x) => /LED|led/i.test(x)).slice(-3).join(' | '));

