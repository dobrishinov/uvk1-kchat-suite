// node tools/doc/capture.js, then python3 tools/doc/make_pics.py: the annotated pictures in */docs/
// Every screen of KChat, KLink and KRelay, as LCD frames (128x64, 8 pages), into screens.json.
const path = require('path');
const { makeNet } = require('../../krelay/tests/net.js');
const W = path.join(__dirname, '..', '..') + '/';   // build the three apps first
const K = W + 'kchat/KChat.app', L = W + 'klink/KLink.app', R = W + 'krelay/KRelay.app';
const S = {};
const snap = (r, name) => { S[name] = Array.from(r.lcd); };
const lit = (r) => r.lcd.slice(0, 128).reduce((s, b) => s + b, 0);
const snapLit = (net, r, name) => { let best = null; for (let i = 0; i < 8; i++) { net.all(130); const n = lit(r); if (!best || n > best.n) best = { n, l: Array.from(r.lcd) }; } S[name] = best.l; };
const type = (net, r, keys, gap = 1100) => { for (const k of keys) { net.key(r, k, 60); net.all(gap); } };

// ---- KChat, no relay: A, B, C; a KLink P in reach too
{
  const net = makeNet([K, K, K, L], ['LZ1AA', 'LZ2BB', 'LZ3CC', 'LZ9LA'], { seed: 3 });
  const [A, B, C, P] = net.radios; net.all(1500);
  type(net, B, ['4', '4', '4', '6', '6', '6']); net.key(B, 'MENU'); net.all(9000);          // B: "IIIOOO"? (multi-tap)
  type(net, A, ['4', '3', '3', '3']); net.key(A, 'MENU'); net.all(1200); snap(A, 'kchat_wait'); net.all(8000);   // A to everyone
  net.key(A, 'F'); net.all(200); net.key(A, 'F'); net.all(200);                            // TO: a station
  type(net, A, ['2', '2', '2']); net.key(A, 'MENU'); net.all(4000);                          // A to one
  net.key(A, 'F'); net.all(100); net.key(A, 'F'); net.all(100); net.key(A, 'F'); net.all(100); net.key(A, 'F'); net.all(300);   // back to ALL
  net.key(C, 'F'); net.key(C, 'F'); net.all(200); type(net, C, ['8', '8']); net.key(C, 'MENU'); net.all(5000);   // C to someone
  type(net, A, ['4', '4', '3']); net.key(A, '3', 60); net.all(200); snap(A, 'kchat_typing');                     // A writing, a key's letters shown
  net.all(1500); snap(A, 'kchat_chat');
  net.key(A, 'UP'); net.all(300); snap(A, 'kchat_select');
  net.key(A, 'MENU'); net.all(300); snap(A, 'kchat_view_rx');
  net.key(A, 'EXIT'); net.all(300);                                                          // the view closed
  net.key(A, 'EXIT'); net.all(300);                                                          // nothing selected
  for (let i = 0; i < 4; i++) { net.key(A, 'F'); net.all(150); }                             // the line emptied
  // KLink P: a PING ALL, the list, the detail
  net.key(P, 'MENU'); net.all(30000);                                                        // a first PING ALL
  type(net, B, ['2']); net.key(B, 'MENU'); net.all(8000);
  snap(P, 'klink_list');
  { net.key(P, 'MENU'); net.all(1200);                                                       // another PING ALL: PINGING blinks
    const lit = () => P.lcd.slice(7 * 128 + 82, 7 * 128 + 113).filter((b) => b).length;
    for (let i = 0; i < 20 && lit() < 25; i++) net.all(100);
    snap(P, 'klink_pinging'); net.all(30000); }
  net.key(P, 'F'); net.all(200); net.key(P, 'MENU'); net.all(300); snap(P, 'klink_detail');
  net.key(P, 'EXIT'); net.all(200);
  net.key(P, 'F'); net.all(200); net.key(P, 'MENU'); net.all(300); snap(P, 'klink_settings');
  for (let i = 0; i < 5; i++) net.key(P, 'DOWN'); net.all(200); snap(P, 'klink_settings_end');
}
// ---- KChat and KLink through a relay; KRelay's screens
{
  const left = new Set(['LZ1AA', 'LZ9LA']);
  const hears = (f, t) => f === 'LZ0RL' || t === 'LZ0RL' || left.has(f) === left.has(t);
  const net = makeNet([K, R, K, L, K], ['LZ1AA', 'LZ0RL', 'LZ2BB', 'LZ9LA', 'LZ4DD'], { seed: 7, hears });
  const [A, RL, B, P, D] = net.radios; net.all(1500);
  type(net, D, ['3']); net.key(D, 'MENU'); net.all(12000);
  type(net, B, ['4', '4']); net.key(B, 'MENU'); net.all(12000);
  net.key(A, 'UP'); net.all(200); net.key(A, 'DOWN'); net.all(300); snap(A, 'kchat_relay_chat');
  net.key(A, 'UP'); net.key(A, 'MENU'); net.all(300); snap(A, 'kchat_view_via');
  net.key(A, 'MENU'); net.all(300); type(net, A, ['5', '5', '5']); net.key(A, 'MENU'); net.all(10000);
  net.key(A, 'UP'); net.key(A, 'MENU'); net.all(300); snap(A, 'kchat_view_delivered_via');
  net.key(A, 'MENU'); net.all(300); snap(A, 'kchat_resend');
  net.key(P, 'MENU'); net.all(25000);
  snap(P, 'klink_list_relay');
  for (let i = 0; i < 4; i++) net.key(P, 'UP');
  for (let i = 0; i < 3; i++) { net.key(P, 'F'); net.all(100); net.key(P, 'MENU'); net.all(300);
    const t = Array.from(P.lcd); if (!S.klink_detail_via && P.lcd.slice(2 * 128, 3 * 128).some((b, x) => b && x > 60)) S.klink_detail_via = t;
    net.key(P, 'EXIT'); net.key(P, 'F'); net.key(P, 'F'); net.all(100); net.key(P, 'DOWN'); }   // (OPEN -> SETTINGS -> PING ALL)
  snapLit(net, RL, 'krelay_main');
  net.key(RL, 'MENU'); net.all(300); snapLit(net, RL, 'krelay_stations'); net.key(RL, 'EXIT'); net.all(200);
  net.key(RL, 'F'); net.key(RL, 'MENU'); net.all(300); snapLit(net, RL, 'krelay_settings');
  for (let i = 0; i < 5; i++) net.key(RL, 'DOWN'); net.all(200); snapLit(net, RL, 'krelay_settings_end');
  for (let i = 0; i < 4; i++) net.key(RL, 'UP'); net.key(RL, 'MENU'); net.key(RL, 'MENU'); net.key(RL, 'EXIT'); net.all(400); snap(RL, 'krelay_off');
}
// ---- KChat's settings and an ALL message with its names, on a fresh net
{
  const net = makeNet([K, K, K, K], ['LZ1AA', 'LZ2BB', 'LZ3CC', 'LZ4DD'], { seed: 5 });
  const [A, B, C, D] = net.radios; net.all(1500);
  for (const r of [B, C, D]) { type(net, r, ['2']); net.key(r, 'MENU'); net.all(9000); }
  net.key(A, 'MENU'); net.all(300); S.kchat_settings = Array.from(A.lcd);
  net.key(A, 'DOWN'); net.key(A, 'MENU'); net.all(300); S.kchat_settings_all = Array.from(A.lcd);
  for (let i = 0; i < 4; i++) net.key(A, 'DOWN'); net.all(300); S.kchat_settings_end = Array.from(A.lcd);
  net.key(A, 'EXIT'); net.all(300);
  type(net, A, ['6', '6', '6', '5', '5', '5']); net.key(A, 'MENU'); net.all(1500); S.kchat_wait_all = Array.from(A.lcd); net.all(15000);
  net.key(A, 'UP'); net.key(A, 'MENU'); net.all(300); S.kchat_view_tx = Array.from(A.lcd);
}
// ---- the first start without a callsign, before and while typing
for (const [app, n] of [[K, 'kchat_callsign'], [L, 'klink_callsign'], [R, 'krelay_callsign']]) {
  const net = makeNet([app, K], [' ', 'LZ2BB'], { seed: 1 }); const [X] = net.radios; net.all(1500);
  S[n] = Array.from(X.lcd);
  net.key(X, '5', 60); net.all(1100); net.key(X, '9', 60); net.all(300); S[n + '_typing'] = Array.from(X.lcd);
}
require('fs').writeFileSync(path.join(__dirname, 'screens.json'), JSON.stringify(S));
console.log(Object.keys(S).length, 'screens');
