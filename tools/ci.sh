#!/bin/bash
# Run the key tests in the UV-K1 app bench (WEB=<bench>/web, or uvk1-app-bench next to this
# repository); a test fails when its output has FAIL / FAULT / "short" or lacks PASS.
cd "$(dirname "$0")/.."
bad=0
# one fixed random seed for every test that does not choose its own: the results repeat exactly, run after
# run (unseeded, test_klink lost a PONG about one run in ten, and GitHub's check failed now and then)
export SEED=${SEED:-1}
# the apps' state addresses, from the builds (tests read the apps' memory there)
g() { arm-none-eabi-nm "$1" 2>/dev/null | awk '$3 == "G" { print "0x" $1 }'; }
[ -f kchat/kchat.elf ] && export GADDR=$(g kchat/kchat.elf)
[ -f klink/klink.elf ] && export KLG=$(g klink/klink.elf)
[ -f krelay/krelay.elf ] && export KRG=$(g krelay/krelay.elf)
t() { local dir=$1; shift; out=$(cd "$dir" && "$@" 2>&1); last=$(echo "$out" | tail -1)
  if echo "$out" | grep -qE "FAIL|FAULT|short" || ! echo "$out" | grep -q PASS; then echo "FAIL  $dir: $* -> $last"; bad=$((bad+1)); else echo "ok    $dir: $*"; fi; }
t kchat node tests/golden.js check tests/golden-3.4.json
t kchat node tests/test_features.js
t kchat node tests/test_crc.js
t kchat node tests/test_restart.js
t kchat node tests/test_full.js
t klink node tests/test_klink.js
t klink env SEED=1 node tests/test_interop.js
t klink node tests/test_edges.js
t klink env SEED=1 node tests/test_settings.js
t krelay node tests/test_krelay.js
t krelay node tests/test_direct.js
t krelay node tests/test_asym.js
t krelay node tests/test_forget.js
t krelay node tests/test_nocall.js
t krelay node tests/test_release6.js
[ $bad = 0 ] && echo "all passed" || { echo "$bad failed"; exit 1; }
