// The network matrix (bench): one run, one JSON line.
//   node tests/test_nets.js ping N topo seed      KLink + N-1 KChat; 4 PING ALL rounds (KLink's table)
//   node tests/test_nets.js chat N topo seed MODE KChat x N writing for 4 minutes (MODE ONE/ALL/OFF)
//   node tests/test_nets.js mix  N topo seed MODE N radios: 2 KLink (AUTO PING 1M) + N-2 KChat writing
// topo: plain (all in reach), relay (all in reach + a relay), sides (two halves, a relay between).
// EVERY=s: each KChat writes every ~s seconds (120). KLG = KLink's G (2.0: 0x200010f0).
const path = require('path');
const { makeNet } = require('./net.js');
const K = process.env.KCHAT || path.join(__dirname, '..', '..', 'kchat', 'KChat.app'), L = process.env.KLINK || path.join(__dirname, '..', '..', 'klink', 'KLink.app');
const R = path.join(__dirname, '..', 'KRelay.app');
const KG = Number(process.env.GADDR || 0x20001274), KLG = Number(process.env.KLG || 0x20001158), KLS = 200;
const [kind, Ns, topo, seedS, MODE] = process.argv.slice(2);
const N = Number(Ns), seed = Number(seedS || 1), every = Number(process.env.EVERY || 120);
const le = (b) => b.reduce((v, y, k) => v + y * 2 ** (8 * k), 0);
let apps = [], calls = [];
if (kind === 'ping') { apps.push(L); calls.push('LZ9LA'); for (let i = 1; i < N; i++) { apps.push(K); calls.push('LZ' + i + 'K' + 'ABCDEFGHIJ'[i]); } }
else if (kind === 'chat') for (let i = 0; i < N; i++) { apps.push(K); calls.push('LZ' + i + 'K' + 'ABCDEFGHIJ'[i]); }
else { apps.push(L, L); calls.push('LZ9LA', 'LZ8LB'); for (let i = 2; i < N; i++) { apps.push(K); calls.push('LZ' + i + 'K' + 'ABCDEFGHIJ'[i]); } }
const side = {}; calls.forEach((c, i) => { side[c] = i % 2 ? 'R' : 'L'; });   // alternate: both kinds on both sides
if (topo !== 'plain') { apps.push(R); calls.push('LZ0RL'); side.LZ0RL = 'X'; }
const hears = topo === 'sides' ? (f, t) => f === 'LZ0RL' || t === 'LZ0RL' || side[f] === side[t] : () => true;
const net = makeNet(apps, calls, { seed, hears });
const radios = net.radios, by = {}; radios.forEach((r) => { by[r.name] = r; });
const chat = radios.filter((r, i) => apps[i] === K), links = radios.filter((r, i) => apps[i] === L);
net.all(1500);
const out = { kind, N, topo, mode: MODE || '', seed };
if (topo !== 'plain' && chat.length) { net.key(chat[0], '1'); net.all(1100); net.key(chat[0], 'MENU'); net.all(18000); }   // the relay heard once
if (kind === 'ping') {
  const P = links[0];
  const table = () => { const st = le(Array.from(P.mem.read(KLG, 4))), n = P.mem.read(st, 1)[0], o = {};
    for (let i = 0; i < n; i++) { const e = Array.from(P.mem.read(st + KLS + i * 24, 24)); o[String.fromCharCode(...e.slice(0, 6)).replace(/\0/g, '')] = e[14]; } return o; };
  out.rounds = [];
  for (let r = 0; r < 4; r++) {
    const t0 = table(); net.key(P, 'MENU'); net.all(Number(process.env.WAITP || (topo === 'plain' ? 14500 : 18000))); const t1 = table(); net.all(45000); const t2 = table();
    let a1 = 0, a2 = 0, aFar = 0, nFar = 0;
    for (const r2 of chat) { const c = r2.name; const x1 = (t1[c] || 0) > (t0[c] || 0), x2 = (t2[c] || 0) > (t0[c] || 0); a1 += x1; a2 += x2; if (side[c] !== side[P.name]) { nFar++; aFar += x2; } }
    out.rounds.push({ first: a1, after: a2, of: chat.length, far: nFar ? [aFar, nFar] : null });
  }
} else {
  if (MODE === 'ALL') for (const A of chat) for (const k of ['MENU', 'DOWN', 'MENU', 'EXIT']) net.key(A, k);
  if (MODE === 'OFF') for (const A of chat) for (const k of ['MENU', 'DOWN', 'MENU', 'MENU', 'DOWN', 'MENU', 'EXIT']) net.key(A, k);   // OFF, 2 repeats
  if (kind === 'mix') for (const P of links) for (const k of ['F', 'F', 'F', 'MENU', 'DOWN', 'MENU', 'MENU', 'MENU', 'EXIT']) net.key(P, k);   // AUTO PING 1M
  let sd = seed * 7 + 3; const rnd = () => { sd = (sd * 1103515245 + 12345) >>> 0; return (sd >>> 8) / 16777216; };
  const t0 = radios[0].T, T = 240000, times = [];
  chat.forEach((A, i) => { let t = t0 + rnd() * every * 1000; while (t < t0 + T) { times.push([t, i]); t += (0.5 + rnd()) * every * 1000; } });
  times.sort((a, b) => a[0] - b[0]);
  const f0 = radios.map((r) => r.logs.filter((l) => /sent/.test(l)).length).reduce((a, b) => a + b);
  for (const [t, i] of times) { const now = Math.max(...radios.map((r) => r.T)); if (t > now) net.all(t - now); const A = chat[i]; A.key = 2; net.all(60); A.key = 19; net.all(950); A.key = 10; net.all(60); A.key = 19; net.all(10); }
  net.all(40000);
  const hist = (r) => { const rd = (a, n) => Array.from(r.mem.read(a, n)); const st = le(rd(KG, 4)), n = rd(st, 1)[0], big = le(rd(st + 40, 4)), o = [];
    for (let i = 0; i < n; i++) { const m = rd(big + i * 49, 9); o.push({ st: m[0], who: String.fromCharCode(...m.slice(3, 9)).replace(/\0/g, '') }); } return o; };
  const H = chat.map(hist);
  let got = 0, want = 0, sent = 0, conf = 0;
  chat.forEach((A, i) => { const mine = H[i].filter((m) => m.st !== 0); sent += mine.length; conf += mine.filter((m) => m.st === 2).length;
    chat.forEach((B, j) => { if (i !== j) { want += mine.length; got += H[j].filter((m) => m.st === 0 && m.who === A.name).length; } }); });
  out.delivered = [got, want]; out.sent = sent; out.typed = times.length; out.confirmed = conf;
  out.frames = radios.map((r) => r.logs.filter((l) => /sent/.test(l)).length).reduce((a, b) => a + b) - f0;
}
out.faults = radios.filter((r) => r.error).map((r) => r.name + ': ' + r.error);
console.log(JSON.stringify(out));
