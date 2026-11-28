// Many radios through one or two relays: each chat station writes now and then for 4 minutes; how
// many messages reach each station of the other side, how many frames per message, and no faults.
//   node tests/test_big.js [scenario] [seed]
// scenarios: one   - 10 KChat (5 a side), one relay
//            two   - 8 KChat (4 a side), two relays both in reach of both sides, SLOT 1 and SLOT 2
//            same  - as two, but both relays on SLOT 1 (their copies meet: for comparison)
//            small - 4 KChat (2 a side), one relay
//            mixed - 6 KChat + 2 KLink (AUTO PING 1 min) + noise, one relay
//            ping  - a KLink (AUTO PING 30 s) with 3 KChat on its side, 4 KChat + a KLink on the other;
//                    the chat writes every EVERY s too: how many PINGs each station answered
// MODE=ONE|ALL|OFF (ONE), REPS=1-3 (with OFF), EVERY=s (60). The KChat history is read from its RAM (G and the offsets below
// are KChat 3.0's: rebuild them with the app).
const path = require('path');
const { makeNet } = require('./net.js');
const K = process.env.KCHAT || path.join(__dirname, '..', '..', 'kchat', 'KChat.app'), R = process.env.KRELAY || path.join(__dirname, '..', 'KRelay.app'), L = process.env.KLINK || path.join(__dirname, '..', '..', 'klink', 'KLink.app');
const G = Number(process.env.GADDR || 0x20001274), BOFF = 40, MSZ = 49;
const scen = process.argv[2] || 'one', seed = Number(process.argv[3] || 1), all = process.env.MODE === 'ALL', every = Number(process.env.EVERY || 60);

let apps = [], calls = [], side = {}, relays = [];
const add = (app, call, s) => { apps.push(app); calls.push(call); side[call] = s; };
if (scen === 'one') { add(R, 'LZ0RA', 'R'); relays = ['LZ0RA']; for (let i = 0; i < 10; i++) add(K, 'LZ' + i + 'K' + 'ABCDEFGHIJ'[i], i < 5 ? 'L' : 'R'); }
if (scen === 'two' || scen === 'same') { add(R, 'LZ0RA', 'R'); add(R, 'LZ0RB', 'R'); relays = ['LZ0RA', 'LZ0RB']; for (let i = 0; i < 8; i++) add(K, 'LZ' + i + 'K' + 'ABCDEFGH'[i], i < 4 ? 'L' : 'R'); }
if (scen === 'small') { add(R, 'LZ0RA', 'R'); relays = ['LZ0RA']; for (let i = 0; i < 4; i++) add(K, 'LZ' + i + 'K' + 'ABCD'[i], i < 2 ? 'L' : 'R'); }
if (scen === 'ping') { add(R, 'LZ0RA', 'R'); relays = ['LZ0RA']; add(L, 'LZ8LA', 'L'); for (let i = 0; i < 7; i++) add(K, 'LZ' + i + 'K' + 'ABCDEFG'[i], i < 3 ? 'L' : 'R'); add(L, 'LZ9LB', 'R'); }
if (scen === 'mixed') { add(R, 'LZ0RA', 'R'); relays = ['LZ0RA']; for (let i = 0; i < 6; i++) add(K, 'LZ' + i + 'K' + 'ABCDEF'[i], i < 3 ? 'L' : 'R'); add(L, 'LZ8LA', 'L'); add(L, 'LZ9LB', 'R'); }
// relays hear everybody and each other; stations hear their own side and the relays
const hears = (f, t) => relays.includes(f) || relays.includes(t) || side[f] === side[t];
const net = makeNet(apps, calls, { seed, hears });
const radios = net.radios, by = {}; radios.forEach((r) => { by[r.name] = r; });
const chat = radios.filter((r) => apps[radios.indexOf(r)] === K), links = radios.filter((r) => apps[radios.indexOf(r)] === L);
net.all(800);
if (scen === 'two') { const B = by.LZ0RB; net.key(B, 'F'); net.key(B, 'MENU'); net.key(B, 'DOWN'); net.key(B, 'MENU'); net.key(B, 'EXIT'); net.key(B, 'F'); }   // SLOT 2
if (all) for (const A of chat) for (const k of ['MENU', 'DOWN', 'MENU', 'EXIT']) net.key(A, k);
const off = process.env.MODE === 'OFF', reps = Number(process.env.REPS || 1);   // OFF: no answers, REPS 1-3 sends
if (off) for (const A of chat) for (const k of ['MENU', 'DOWN', 'MENU', 'MENU', 'DOWN'].concat(Array(reps - 1).fill('MENU'), ['EXIT'])) net.key(A, k);   // GROUP DELIVERY OFF, REPEATS
if (scen === 'mixed') { for (const r of radios) r.env.fskNoise = 8000; for (const P of links) for (const k of ['F', 'F', 'F', 'MENU', 'DOWN', 'MENU', 'MENU', 'MENU', 'EXIT']) net.key(P, k); }   // AUTO PING 1M
if (scen === 'ping') for (const k of ['F', 'F', 'F', 'MENU', 'DOWN', 'MENU', 'MENU', 'EXIT']) net.key(by.LZ8LA, k);   // AUTO PING 30S
let sd = seed * 7 + 3; const rnd = () => { sd = (sd * 1103515245 + 12345) >>> 0; return (sd >>> 8) / 16777216; };
const t0 = radios[0].T, T = 240000, times = [];
chat.forEach((A, i) => { let t = t0 + rnd() * every * 1000; while (t < t0 + T) { times.push([t, i]); t += (0.5 + rnd()) * every * 1000; } });
times.sort((a, b) => a[0] - b[0]);
for (const [t, i] of times) { const now = Math.max(...radios.map((r) => r.T)); if (t > now) net.all(t - now); const A = chat[i]; A.key = 2; net.all(60); A.key = 19; net.all(950); A.key = 10; net.all(60); A.key = 19; net.all(10); }
net.all(30000);
function history(r) {
  const rd = (a, n) => Array.from(r.mem.read(a, n)); const le = (b) => b.reduce((s, x, i) => s + x * 2 ** (8 * i), 0);
  const st = le(rd(G, 4)), n = rd(st, 1)[0], big = le(rd(st + BOFF, 4)); const out = [];
  for (let i = 0; i < n; i++) { const m = rd(big + i * MSZ, 9); out.push({ st: m[0], who: String.fromCharCode(...m.slice(3, 9)).replace(/\0/g, '') }); }
  return out;
}
const hist = chat.map(history);
let far = 0, farOk = 0, near = 0, nearOk = 0, sent = 0;
chat.forEach((A, i) => {
  const mine = hist[i].filter((m) => m.st !== 0).length; sent += mine;
  chat.forEach((B, j) => { if (i === j) return; const got = hist[j].filter((m) => m.st === 0 && m.who === A.name).length;
    if (side[A.name] === side[B.name]) { near += mine; nearOk += got; } else { far += mine; farOk += got; } });
});
const frames = radios.map((r) => r.logs.filter((l) => /sent/.test(l)).length).reduce((a, b) => a + b);
const faults = radios.filter((r) => r.error).map((r) => r.name + ': ' + r.error);
let pings = null;
if (scen === 'ping') {                                   // the pinging KLink's table: each station's answered / asked
  const P = by.LZ8LA, rd = (x, n) => Array.from(P.mem.read(x, n)), le = (q) => q.reduce((v, y, k) => v + y * 2 ** (8 * k), 0);
  const st = le(rd(Number(process.env.KLG || '0x20001158'), 4)), n = rd(st, 1)[0];   // KLink 2.0's G (KLG for another build); s at +200 (1.8-1.9: KLS=192), 24 bytes each
  pings = { near: [0, 0], far: [0, 0] };
  for (let i = 0; i < n; i++) { const e = rd(st + Number(process.env.KLS || 200) + i * 24, 24), c = String.fromCharCode(...e.slice(0, 6)).replace(/\0/g, '');
    if (!side[c]) continue; const w = side[c] === 'L' ? pings.near : pings.far; w[0] += e[14]; w[1] += e[13]; }
}
console.log(JSON.stringify({ pings, scen, mode: off ? 'OFF' + reps : all ? 'ALL' : 'ONE', every, seed, near: [nearOk, near], far: [farOk, far], sent, typed: times.length, frames, faults }));
