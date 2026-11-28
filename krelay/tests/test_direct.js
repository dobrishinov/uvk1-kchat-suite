// Messages and PINGs to one station with a relay around. Three cases: neighbours (all hear all),
// across the relay (the two sides do not hear each other), one-way (A does not hear X, X hears A).
// Each on SLOT 1 and 2, 6 seeds: a KChat message to one station (delivered? A's tries? the relay's
// copies?) and a KLink PING to one station (answered?).
//   node tests/test_direct.js            (KCHAT=, KLINK=, KRELAY= for other builds)
const path = require('path');
const { makeNet } = require('./net.js');
const K = process.env.KCHAT || path.join(__dirname, '..', '..', 'kchat', 'KChat.app');
const L = process.env.KLINK || path.join(__dirname, '..', '..', 'klink', 'KLink.app');
const R = process.env.KRELAY || path.join(__dirname, '..', 'KRelay.app');
const G = Number(process.env.GADDR || 0x20001274);
const cases = {
  neighbours: () => true,
  across: (f, t) => f === 'LZ0RL' || t === 'LZ0RL',
  oneway: (f, t) => !(f === 'LZ2XX' && (t === 'LZ1AA' || t === 'LZ8LA')),
};
const sent = (r) => r.logs.filter((x) => /sent/.test(x)).length;
let bad = 0;
for (const [name, hears] of Object.entries(cases)) for (const slot of [1, 2]) {
  let ok = 0, tries = 0, copies = 0, pong = 0;
  for (let seed = 1; seed <= 6; seed++) {
    // the chat: A -> X (to one)
    let net = makeNet([K, R, K], ['LZ1AA', 'LZ0RL', 'LZ2XX'], { seed, hears });
    let [A, RL, X] = net.radios; net.all(800);
    if (slot === 2) for (const k of ['F', 'MENU', 'DOWN', 'MENU', 'EXIT', 'F']) net.key(RL, k);
    net.key(X, '2'); net.all(1100); net.key(X, 'MENU'); net.all(12000);          // A learns X (TO: list)
    net.key(A, 'F'); net.key(A, 'F'); net.all(200);
    const a0 = sent(A), r0 = sent(RL);
    net.key(A, '4'); net.all(1100); net.key(A, 'MENU'); net.all(20000);
    tries += sent(A) - a0; copies += sent(RL) - r0;
    const rd = (a, n) => Array.from(A.mem.read(a, n)), le = (b) => b.reduce((s, x, i) => s + x * 2 ** (8 * i), 0);
    const st = le(rd(G, 4)), n = rd(st, 1)[0], big = le(rd(st + 40, 4));
    if (rd(big + (n - 1) * 49, 1)[0] === 2) ok++;
    // the link: a KLink P (where A was) pings X alone: PING <station>, then OK
    net = makeNet([L, R, K], ['LZ8LA', 'LZ0RL', 'LZ2XX'], { seed, hears: (f, t) => hears(f === 'LZ8LA' ? 'LZ1AA' : f, t === 'LZ8LA' ? 'LZ1AA' : t) });
    const [P, RL2, X2] = net.radios; net.all(800);
    if (slot === 2) for (const k of ['F', 'MENU', 'DOWN', 'MENU', 'EXIT', 'F']) net.key(RL2, k);
    net.key(X2, '2'); net.all(1100); net.key(X2, 'MENU'); net.all(12000);        // P lists X
    net.key(P, 'F'); net.key(P, 'MENU'); net.all(100); net.key(P, 'MENU'); net.all(12000);   // F: OPEN, MENU: PING it
    const s = Array.from(P.mem.read(Number(process.env.KLG || 0x20001158), 4)).reduce((v, y, k) => v + y * 2 ** (8 * k), 0);
    const e = Array.from(P.mem.read(s + Number(process.env.KLS || 200), 24));   // KLink 2.0: the station table at +200 (1.8-1.9: KLS=192)
    if (e[14] > 0) pong++;
  }
  const line = `${name.padEnd(10)} SLOT ${slot}: message to one delivered ${ok}/6 (A sent ${(tries / 6).toFixed(1)} times, the relay ${(copies / 6).toFixed(1)} copies); PING to one answered ${pong}/6`;
  if (ok < 6 || pong < 5) bad++;
  console.log(line);
}
console.log(bad ? bad + ' case(s) short' : 'PASS');
