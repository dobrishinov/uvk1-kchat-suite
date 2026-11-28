// KLink with KLinks, with KChats and mixed (and with noise): PING ALL x8, PING one to each station;
// the answers counted by KLink (read from its RAM) and by the logs.
//   node tests/test_matrix.js [ll|lk|mix|big|noise|all]
// KLink with KLink and with KChat: group sizes and mixes, PING ALL x8 and PING one to each station,
// then checks from the logs and from KLink's own counters (read from its RAM)
const path = require('path');
const { makeNet } = require('./net.js');
const K = path.join(__dirname, '..', '..', 'kchat', 'KChat.app'), L = path.join(__dirname, '..', 'KLink.app');
const sent = (r) => r.logs.filter((l) => /sent/.test(l)).length;
function stations(P) {                                   // KLink's list: entries of 24 bytes at state+200 (KLG: its state pointer)
  const ram = Array.from(P.mem.read(0x20000000, 0x4000)); let best = { a: 0, n: 0 };
  if (process.env.KLG) {                                 // (a scan for "LZ" rows could find a stale copy on the stack with one station)
    const g = Number(process.env.KLG) - 0x20000000, st = (ram[g] | ram[g + 1] << 8 | ram[g + 2] << 16 | ram[g + 3] << 24) - 0x20000000;
    best = { a: st + 200, n: ram[st] };
  } else
  for (let a = 0; a + 24 < ram.length; a++) { let n = 0; for (let e = a; e + 24 <= ram.length && ram[e] === 76 && ram[e + 1] === 90; e += 24) n++; if (n > best.n) best = { a, n }; }
  const out = [];
  for (let i = 0; i < best.n; i++) { const e = best.a + i * 24; out.push({ call: String.fromCharCode(...ram.slice(e, e + 6)).replace(/\0/g, ''), in: ram[e + 6], out: ram[e + 9], bat: ram[e + 12], sent: ram[e + 13], answered: ram[e + 14] }); }
  return out;
}
let fails = 0;
function run(label, apps, opts = {}) {
  const calls = apps.map((_, i) => 'LZ' + (i + 1) + 'AB');
  const net = makeNet(apps, calls); const R = net.radios; const P = R[0];
  if (opts.noise) for (const r of R) r.env.fskNoise = opts.noise;
  const idle = () => { for (let t = 0; t < 20000 && P.lcd.slice(50, 88).some((b) => b); t += 250) net.all(250); };   // WAIT (and the follow-ups) over
  net.all(800);
  const others = R.slice(1); const answers = others.map(() => 0); let early = 0;
  const pings = opts.pings || 8;
  for (let k = 0; k < pings; k++) {
    const s0 = others.map(sent); const t0 = P.T;
    net.key(P, 'MENU'); let end = null;
    for (let t = 0; t < 15500; t += 250) { net.all(250); if (end === null && t > 1000 && !P.lcd.slice(50, 88).some((b) => b)) end = (P.T - t0) / 1000; }
    idle();                                              // the follow-ups too
    others.forEach((r, i) => { if (sent(r) > s0[i]) answers[i]++; });
    if (end !== null && end < 13) early++;
  }
  // PING one to each station: only it answers (it may answer twice: a follow-up when its PONG was lost)
  idle();
  let oneOk = 0, oneTotal = 0;
  const list = stations(P);
  for (let row = 0; row < list.length; row++) {
    for (let i = 0; i < 12; i++) net.key(P, 'UP');
    for (let i = 0; i < row; i++) net.key(P, 'DOWN');
    net.key(P, 'F'); net.key(P, 'MENU'); net.all(50);   // OPEN
    const s0 = others.map(sent); net.key(P, 'MENU'); net.all(3000); idle();   // PING
    const d = others.map((r, i) => sent(r) - s0[i]); oneTotal++;
    if (d.filter((x) => x > 0).length === 1) oneOk++;
    net.key(P, 'EXIT'); net.key(P, 'F'); net.key(P, 'F'); net.all(50);   // the list, PING ALL
  }
  const st = stations(P);
  const bad = st.filter((s) => s.answered > s.sent);
  const okAll = answers.every((a) => a >= pings * 0.6);
  const faults = R.filter((r) => r.error).map((r) => r.name + ': ' + r.error);
  const ok = okAll && oneOk === oneTotal && !bad.length && !faults.length && st.length === others.length;
  if (!ok) fails++;
  const rate = st.map((x) => x.answered + '/' + x.sent).join(' ');
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label.padEnd(26)} KLink counted ${rate}; answers per station ${answers.join(' ')} of ${pings}; early stops ${early}/${pings}; ` +
    `PING one ${oneOk}/${oneTotal}; listed ${st.length}/${others.length}; answered<=sent ${bad.length ? 'NO' : 'yes'}${faults.length ? ' ' + faults.join(', ') : ''}`);
}
const mode = process.argv[2] || 'all';
if (mode === 'big') { run('KLink + 6 KChat', [L, K, K, K, K, K, K]); run('KLink + 3 KChat, noise', [L, K, K, K], { noise: 4000 }); run('KLink + 3 KLink', [L, L, L, L]); }
if (mode === 'noise') { for (let i = 0; i < 3; i++) run('KLink + 3 KChat, noise', [L, K, K, K], { noise: 4000 }); }
if (mode === 'll' || mode === 'all') { run('KLink + 1 KLink', [L, L]); run('KLink + 2 KLink', [L, L, L]); run('KLink + 3 KLink', [L, L, L, L]); }
if (mode === 'lk' || mode === 'all') { run('KLink + 1 KChat', [L, K]); run('KLink + 3 KChat', [L, K, K, K]); run('KLink + 6 KChat', [L, K, K, K, K, K, K]); }
if (mode === 'mix' || mode === 'all') { run('KLink + KLink + 4 KChat', [L, L, K, K, K, K]); run('KLink + 2 KLink + 3 KChat', [L, L, L, K, K, K]); run('KLink + 3 KChat, noise', [L, K, K, K], { noise: 4000 }); }
console.log(fails ? fails + ' FAILED' : 'PASS');
