// No callsign on the first start (the bench's boot callsign blank: ' '; an empty one becomes F4HWN):
// EXIT closes each app; with one typed (MENU) it works.
const path = require('path');
const { makeNet } = require('./net.js');
const W = path.join(__dirname, '..', '..') + '/';
let bad = 0;
for (const [app, n] of [['kchat/KChat.app', 'KChat'], ['klink/KLink.app', 'KLink'], ['krelay/KRelay.app', 'KRelay']]) {
  const net = makeNet([W + app, W + 'kchat/KChat.app'], [' ', 'LZ2BB'], { seed: 1 });
  const [X, B] = net.radios; net.all(1500);
  const before = X.mode;
  net.key(X, 'EXIT'); net.all(800);
  const quit = X.mode;
  // with a callsign typed and applied it stays open
  X.launch(0); net.all(1500);
  for (const k of ['5', '9', 'MENU']) { net.key(X, k); net.all(1200); }
  const open1 = X.mode; net.key(X, 'EXIT'); net.all(500); const after = X.mode;
  if (quit !== 'menu' || open1 !== 'app' || X.error) bad++;
  console.log(`${n.padEnd(6)}: no callsign, EXIT -> ${quit === 'menu' ? 'closed (ok)' : 'still ' + quit + ' (FAIL)'}; after typing one and MENU: ${open1 === 'app' ? 'open (ok)' : open1 + ' (FAIL)'}, then EXIT: ${after === 'app' ? 'still open (a screen back)' : 'closed'} ${X.error || ''}`);
}
console.log(bad ? bad + ' FAILED' : 'PASS');
