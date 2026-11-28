import subprocess, json, os, sys, time
OUT = os.environ.get('OUT', 'matrix.jsonl')
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
jobs = []
for topo in ('plain', 'relay', 'sides'):
    for N in (2, 3, 4, 6, 8, 10):
        if topo == 'sides' and N < 3: continue
        for s in (1, 2, 3): jobs.append(['ping', N, topo, s, ''])
for topo in ('plain', 'sides'):
    for N in (2, 3, 4, 6, 8, 10):
        if topo == 'sides' and N < 4: continue
        for mode in ('ONE', 'ALL', 'OFF'):
            for s in (1, 2): jobs.append(['chat', N, topo, s, mode])
for topo in ('plain', 'sides'):
    for N in (4, 6, 8, 10):
        for s in (1, 2): jobs.append(['mix', N, topo, s, 'ONE'])
done = set()
if os.path.exists(OUT):
    for l in open(OUT):
        j = json.loads(l); done.add((j['kind'], j['N'], j['topo'], j['seed'], j['mode']))
t0 = time.time(); n = 0
for k, N, topo, s, mode in jobs:
    if (k, N, topo, s, mode) in done: continue
    if time.time() - t0 > float(sys.argv[1] if len(sys.argv) > 1 else 240): break
    args = ['node', 'tests/test_nets.js', k, str(N), topo, str(s)] + ([mode] if mode else [])
    r = subprocess.run(args, cwd=D, capture_output=True, text=True, timeout=150)
    line = r.stdout.strip().splitlines()[-1] if r.stdout.strip() else json.dumps({'kind': k, 'N': N, 'topo': topo, 'seed': s, 'mode': mode, 'error': r.stderr[-300:]})
    open(OUT, 'a').write(line + '\n'); n += 1
left = sum(1 for j in jobs if tuple(j) not in done) - n
print(f'ran {n}, left {left} of {len(jobs)}')
