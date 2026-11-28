// KLink's PING ALL to 6 KChat: how many answers KLink counts after the first round (13.5 s, or
// 17 s with a relay) and after its follow-ups. Three nets, 6 seeds x 3 rounds each:
//   plain   - everyone in reach, no relay
//   inreach - everyone in reach, a relay too
//   sides   - KLink + 3 KChat on one side, 3 KChat on the other, the relay between
//   node tests/test_pingall.js [net...]   (KCHAT=, KLINK=, KRELAY=; KLG / KLS for older KLink)
const path = require('path');
const { makeNet } = require('./net.js');
const K = process.env.KCHAT || path.join(__dirname, '..', '..', 'kchat', 'KChat.app');
const L = process.env.KLINK || path.join(__dirname, '..', '..', 'klink', 'KLink.app');
const R = process.env.KRELAY || path.join(__dirname, '..', 'KRelay.app');
const KLG = Number(process.env.KLG || 0x20001158), KLS = Number(process.env.KLS || 200);
const calls = ['LZ1AA', 'LZ2BB', 'LZ3CC', 'LZ4DD', 'LZ5EE', 'LZ6FF'];
const near = new Set(['LZ8LA', 'LZ1AA', 'LZ2BB', 'LZ3CC']);
const nets = {
  plain: { relay: false, hears: () => true },
  inreach: { relay: true, hears: () => true },
  sides: { relay: true, hears: (f, t) => f === 'LZ0RL' || t === 'LZ0RL' || near.has(f) === near.has(t) },
};
const le = (b) => b.reduce((v, y, k) => v + y * 2 ** (8 * k), 0);
for (const name of (process.argv.length > 2 ? process.argv.slice(2) : Object.keys(nets))) {
  const cfg = nets[name];
  const sum = { n1: 0, n2: 0, f1: 0, f2: 0, nn: 0, fn: 0, rounds: 0, byRound: [0, 0, 0, 0, 0], byRoundN: [0, 0, 0, 0, 0] };
  for (let seed = 1; seed <= 6; seed++) {
    const apps = [L, ...calls.map(() => K)].concat(cfg.relay ? [R] : []);
    const names = ['LZ8LA', ...calls].concat(cfg.relay ? ['LZ0RL'] : []);
    const net = makeNet(apps, names, { seed, hears: cfg.hears });
    const P = net.radios[0]; net.all(1500);
    // the answered count of each station in KLink's table
    const table = () => { const st = le(Array.from(P.mem.read(KLG, 4))), n = P.mem.read(st, 1)[0], o = {};
      for (let i = 0; i < n; i++) { const e = Array.from(P.mem.read(st + KLS + i * 24, 24)); o[String.fromCharCode(...e.slice(0, 6)).replace(/\0/g, '')] = e[14]; } return o; };
    if (cfg.relay) { net.key(net.radios[1], '2'); net.all(1100); net.key(net.radios[1], 'MENU'); net.all(15000); }   // the relay heard once
    for (let round = 0; round < Number(process.env.ROUNDS || 3); round++) {
      const t0 = table();
      net.key(P, 'MENU'); net.all(cfg.relay ? 18000 : 14500);           // PING ALL, its window
      const t1 = table();
      net.all(Number(process.env.FOLLOW || 30) * 1000);                // the follow-ups (FOLLOW=s)
      const t2 = table();
      for (const c of calls) {
        const a1 = (t1[c] || 0) > (t0[c] || 0) ? 1 : 0, a2 = (t2[c] || 0) > (t0[c] || 0) ? 1 : 0;
        if (near.has(c) || name !== 'sides') { sum.n1 += a1; sum.n2 += a2; sum.nn++; } else { sum.f1 += a1; sum.f2 += a2; sum.fn++; }
        sum.byRound[Math.min(round, 4)] += a2; sum.byRoundN[Math.min(round, 4)]++;
      }
      sum.rounds++; net.all(3000);
    }
    if (net.radios.some((r) => r.error)) console.log('FAULT', net.radios.filter((r) => r.error).map((r) => r.name + ' ' + r.error));
  }
  const pc = (a, b) => (b ? Math.round(100 * a / b) + '%' : '-');
  console.log(`${name.padEnd(8)} by PING (1st, 2nd, ...: after its follow-ups): ` + sum.byRound.map((v, i) => sum.byRoundN[i] ? Math.round(100 * v / sum.byRoundN[i]) + '%' : '').filter(Boolean).join(' '));
  console.log(`${name.padEnd(8)} first round: ${name === 'sides' ? 'near ' + pc(sum.n1, sum.nn) + ', far ' + pc(sum.f1, sum.fn) : pc(sum.n1, sum.nn)};  after the follow-ups: ${name === 'sides' ? 'near ' + pc(sum.n2, sum.nn) + ', far ' + pc(sum.f2, sum.fn) : pc(sum.n2, sum.nn)}`);
}
