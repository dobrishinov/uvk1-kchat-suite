// Golden scenarios: repeatable runs (a fixed seed) of KChat in the situations that matter; every
// frame sent and received by every radio (with its time) and every radio's final screen.
//   node tests/golden.js record [file]   writes them (default tests/golden.json) from KChat.app
//   node tests/golden.js check [file]    runs them again and says which differ, and where
// A change that must not change behaviour (a clean-up) passes `check` against the golden file of
// the version before it (time moves only in the app's waits, so code of another size gives the same
// times; frames may still move by up to 50 ms);
// a change that does change it must differ only where it should.
const path = require('path'), fs = require('fs');
const { makeNet } = require('./net.js');
const APP = process.env.APP || path.join(__dirname, '..', 'KChat.app');
const [mode = 'check', file = path.join(__dirname, 'golden.json')] = process.argv.slice(2);

const send = (net, r, keys) => { for (const k of keys) net.key(r, k); net.all(1100); net.key(r, 'MENU'); };
const setDelivery = (net, r, downs) => { net.key(r, 'MENU'); net.key(r, 'DOWN'); for (let i = 0; i < downs; i++) net.key(r, 'MENU'); net.key(r, 'EXIT'); };

const SCENARIOS = {
  'to everyone, ONE, 3 radios': (net, [A]) => { send(net, A, ['4', '4']); net.all(9000); },
  'to everyone, ALL, 4 radios': (net, [A]) => { setDelivery(net, A, 1); send(net, A, ['2']); net.all(16000); },
  'to everyone, OFF x3': (net, [A]) => { setDelivery(net, A, 2); net.key(A, 'MENU'); net.key(A, 'DOWN'); net.key(A, 'DOWN'); net.key(A, 'MENU'); net.key(A, 'MENU'); net.key(A, 'EXIT'); send(net, A, ['3']); net.all(6000); },
  'to one station': (net, [A, B]) => { send(net, B, ['5']); net.all(7000); net.key(A, 'UP'); net.key(A, 'DOWN'); net.key(A, 'F'); net.key(A, 'F'); send(net, A, ['6']); net.all(6000); },
  'a reply from the view': (net, [A, B]) => { send(net, B, ['7']); net.all(7000); net.key(A, 'UP'); net.key(A, 'MENU'); net.all(300); net.key(A, 'MENU'); send(net, A, ['8']); net.all(6000); },
  'a station gone: NOT DELIVERED': (net, [A, B]) => { send(net, B, ['2']); net.all(7000); B.mode = 'off'; net.key(A, 'UP'); net.key(A, 'DOWN'); net.key(A, 'F'); net.key(A, 'F'); send(net, A, ['3']); net.all(12000); },
  'noise': (net, R) => { for (const r of R) r.env.fskNoise = 3000; send(net, R[0], ['9']); net.all(9000); send(net, R[1], ['2']); net.all(9000); },
  'two at once': (net, [A, B]) => { for (const k of ['2']) { net.key(A, k); net.key(B, k); } net.all(1100); A.key = 10; B.key = 10; net.all(120); A.key = 19; B.key = 19; net.all(12000); },
  'a restart between messages': (net, [A]) => { send(net, A, ['2']); net.all(8000); net.key(A, 'EXIT'); net.all(400); A.launch(0); net.all(1500); send(net, A, ['3']); net.all(8000); },
  'history full': (net, [A, B]) => { setDelivery(net, B, 2); for (let m = 0; m < 38; m++) { send(net, B, [String(2 + m % 8)]); net.all(2500); } net.key(A, 'UP'); net.all(300); },
  'settings and the statistics': (net, [A]) => { net.key(A, 'MENU'); for (let i = 0; i < 5; i++) net.key(A, 'DOWN'); net.all(300); },
  'writing: multi-tap, modes, copy, paste': (net, [A]) => { for (const k of ['4', '4', '3', 'STAR', '5', 'F', 'SIDE1', 'SIDE2']) { net.key(A, k, 60); net.all(1000); } },
  'resend from the view': (net, [A]) => { send(net, A, ['2']); net.all(8000); net.key(A, 'UP'); net.key(A, 'MENU'); net.all(300); net.key(A, 'MENU'); net.all(300); net.key(A, 'MENU'); net.all(8000); },
  'clear chat': (net, [A, B]) => { send(net, B, ['2']); net.all(8000); net.key(A, 'MENU'); for (let k = 0; k < 5; k++) net.key(A, 'DOWN'); net.key(A, 'MENU'); net.key(A, 'EXIT'); net.all(300); },
};
const SIZES = { 'to everyone, ALL, 4 radios': 4 };

function run(name) {
  const n = SIZES[name] || 3, calls = ['LZ1AA', 'LZ2BB', 'LZ3CC', 'LZ4DD'].slice(0, n);
  const net = makeNet(APP, calls, { seed: 1000 + Object.keys(SCENARIOS).indexOf(name), timing: 'fixed' });
  net.all(800);
  SCENARIOS[name](net, net.radios);
  net.all(500);
  return net.radios.map((r) => ({ name: r.name, error: r.error || null,
    frames: r.logs.filter((l) => /fsk:/.test(l)).map((l) => l.replace(/ on 434.50000 MHz/, '')),
    screen: Array.from(r.lcd).join(',') }));
}

if (mode === 'record') {
  const out = {};
  for (const name of Object.keys(SCENARIOS)) { out[name] = run(name); console.log('recorded', name); }
  fs.writeFileSync(file, JSON.stringify(out));
  console.log('->', file);
} else {
  const gold = JSON.parse(fs.readFileSync(file, 'utf8')); let bad = 0;
  for (const name of Object.keys(SCENARIOS)) {
    if (!gold[name]) { console.log('new  ' + name + ' (not in this file)'); continue; }
    const now = run(name), was = gold[name];
    const diffs = [];
    now.forEach((r, i) => {
      if (r.error) diffs.push(`${r.name} fault: ${r.error}`);
      const a = was[i].frames, b = r.frames;              // the same frames in the same order, within 50 ms
      const sameF = (x, y) => y !== undefined && x.slice(x.indexOf(' ')) === y.slice(y.indexOf(' ')) && Math.abs(parseFloat(x) - parseFloat(y)) <= 0.05;
      const k = a.findIndex((x, j) => !sameF(x, b[j]));
      if (k >= 0 || a.length !== b.length) diffs.push(`${r.name} frames differ at #${k >= 0 ? k : Math.min(a.length, b.length)}: was "${a[k >= 0 ? k : a.length] || '-'}", now "${b[k >= 0 ? k : b.length] || '-'}"`);
      if (r.screen !== was[i].screen) diffs.push(`${r.name} screen differs`);
    });
    console.log((diffs.length ? 'DIFF ' : 'same ') + name + (diffs.length ? '\n     ' + diffs.join('\n     ') : ''));
    if (diffs.length) bad++;
  }
  console.log(bad ? bad + ' scenario(s) differ' : 'PASS: every scenario as recorded');
  process.exit(bad ? 1 : 0);
}
