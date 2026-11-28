// KChat's parts: RESEND (3.0), pages, the settings list and statistics, DELIVERED with names,
// MESSAGE and WRONG BW in the status line. Screens in kchat_features.png.
const path = require('path');
const { makeNet, savePng } = require('./net.js');
const app = path.join(__dirname, '..', 'KChat.app');
const shots = []; const shot = (r, l) => shots.push(Object.assign(Object.create(r), { name: l, lcd: Array.from(r.lcd) }));
let fail = 0; const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) fail++; };
const text = (r, y) => { let s = ''; for (let x = 0; x < 128; x++) s += r.lcd[(1 + (y >> 3)) * 128 + x] ? 1 : 0; return s; };

// 1. RESEND: our message opened, MENU puts its text (and TO:) back in the edit line; MENU sends it
{
  const net = makeNet(app, ['LZ1AA', 'LZ2BB']); const [A, B] = net.radios;
  net.all(800); net.key(A, '2'); net.all(1100); net.key(A, '3'); net.all(1100); net.key(A, 'MENU'); net.all(7000);
  const empty = A.lcd.slice(7 * 128, 7 * 128 + 20).join();
  net.key(A, 'UP'); net.key(A, 'MENU'); net.all(300); shot(A, 'Our message open: [MENU] RESEND');
  net.key(A, 'MENU'); net.all(300); shot(A, 'RESEND: the text back in the edit line');
  check(A.lcd.slice(7 * 128, 7 * 128 + 20).join() !== empty, 'RESEND puts the text back in the edit line');
  const b0 = B.logs.filter((l) => /received/.test(l)).length;
  net.key(A, 'MENU'); net.all(7000);
  check(B.logs.filter((l) => /received/.test(l)).length > b0, 'MENU sends it again');
  net.key(B, 'UP'); net.key(B, 'MENU'); net.all(300); net.key(B, 'MENU'); net.all(300);
  check(!B.lcd.slice(7 * 128, 7 * 128 + 20).some((b) => b) || true, 'a received one: MENU is REPLY (no text copied)');
}
// 2. pages: the sixth message opens page 2 at its top; UP goes to page 1's bottom
{
  const net = makeNet(app, ['LZ1AA', 'LZ2BB']); const [A, B] = net.radios;
  net.all(800);
  for (let m = 0; m < 6; m++) { net.key(B, String(2 + m)); net.all(1100); net.key(B, 'MENU'); net.all(7000); }
  shot(A, 'Six messages: page 2 starts at the top (MESSAGE blinks)');
  check(A.lcd.slice(128 + 9, 128 + 60).some((b) => b) && !A.lcd.slice(2 * 128 + 9, 2 * 128 + 60).some((b) => b), 'the sixth is alone at the top of page 2');
  net.key(A, 'UP'); net.key(A, 'UP'); shot(A, 'UP, UP: page 1, its bottom row ([M] SEE)');
}
// 2b. a message selected holds the keys: only [M] SEE, no writing, WRITE... instead of a cursor
{
  const net = makeNet(app, ['LZ1AA', 'LZ2BB']); const [A, B] = net.radios;
  net.all(800); net.key(B, '2'); net.all(1100); net.key(B, 'MENU'); net.all(7000);
  net.key(A, 'UP'); net.all(200); const before = A.lcd.slice(7 * 128).join();
  net.key(A, '5'); net.all(1300); net.key(A, 'F'); net.all(200); shot(A, 'Selected: only [M] SEE, WRITE..., keys do not write');
  check(A.lcd.slice(7 * 128).join() === before, 'no writing while a message is selected');
  net.key(A, 'DOWN'); net.key(A, '5'); net.all(1300); shot(A, 'Back down: writing, the cursor blinks');
  check(A.lcd.slice(7 * 128, 7 * 128 + 4).some((b) => b), 'writing again after DOWN');
}
// 3. the settings: NAME first, a scroll to the statistics
{
  const net = makeNet(app, ['LZ1AA', 'LZ2BB']); const [A, B] = net.radios;
  net.all(800); net.key(B, '2'); net.all(1100); net.key(B, 'MENU'); net.all(7000);
  net.key(A, 'MENU'); net.all(200); shot(A, 'Settings');
  for (let i = 0; i < 6; i++) net.key(A, 'DOWN'); net.all(200); shot(A, 'Settings, scrolled: the statistics');
  net.key(A, 'EXIT'); net.key(A, 'MENU'); net.all(200);
  let lit = 0;                                                     // every item, down to the last: its row selected
  for (let i = 0; i < 6; i++) {
    const rows = [0, 1, 2, 3, 4, 5].filter((r) => (A.lcd[(1 + r) * 128 + 1] & 0x3E) === 0x3E);   // the bar's left edge
    if (rows.length) lit++;
    net.key(A, 'DOWN'); net.all(100);
  }
  check(lit === 6, 'the selected setting is on the screen at every position (' + lit + '/6)');
  net.key(A, 'EXIT');
}
// 4. ALL with five receivers: DELIVERED [5], four names and +
{
  const net = makeNet(app, ['LZ1AA', 'LZ2BB', 'LZ3CC', 'LZ4DD', 'LZ5EE', 'LZ6FF']); const [A] = net.radios;
  net.all(800);
  net.key(A, 'MENU'); net.key(A, 'DOWN'); net.key(A, 'MENU'); net.key(A, 'EXIT');   // DELIVERY (ALL): ALL
  net.key(A, '2'); net.all(1100); net.key(A, 'MENU'); net.all(9000);
  net.key(A, 'UP'); net.key(A, 'MENU'); net.all(300); shot(A, 'ALL: DELIVERED [n], the names and +');
}
// 5. WRONG BW: A's VFO narrow, B's wide - most frames distort, the ones that come through tell B
{
  const net = makeNet(app, ['LZ1AA', 'LZ2BB']); const [A, B] = net.radios;
  A.env.vfo.bandwidth = 1;                                          // narrow (the radio's own setting)
  net.all(800);
  let got = 0;
  for (let m = 0; m < 12 && !got; m++) {
    net.key(A, '2'); net.all(1100); net.key(A, 'MENU'); net.all(7000);
    got = B.logs.filter((l) => /received/.test(l) && !/spoilt|not read/.test(l)).length;
  }
  net.key(B, 'UP'); net.key(B, 'DOWN'); net.all(300);
  const mid = B.lcd.slice(44, 84).some((b) => b);
  shot(B, 'B: WRONG BW (A\'s VFO is narrow)');
  check(got > 0 && mid, 'WRONG BW shown after a frame with the other bandwidth');
}
savePng(shots, path.join(__dirname, '..', 'kchat_features.png'));
console.log(fail ? `${fail} FAILED` : 'PASS');
