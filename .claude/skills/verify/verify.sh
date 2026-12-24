#!/usr/bin/env bash
# Every offline check for this repo, run side by side. Prints one line per check, then every failed test by name.
# Usage: bash .claude/skills/verify/verify.sh      Exit code: 0 = all passed, 1 = something failed.
set -uo pipefail
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)" || exit 1
[[ node_modules/.package-lock.json -nt package-lock.json ]] || npm ci --no-audit --no-fund || exit 1
LOGS=$(mktemp -d)
PY=; for p in python3 python; do
  "$p" -c 'import sys; sys.exit(sys.version_info < (3, 9))' 2>/dev/null && { PY=$p; break; }
done

names=(); pids=()
check() { local name=$1; shift; "$@" >"$LOGS/$name.log" 2>&1 & names+=("$name"); pids+=("$!"); }

check build    npm run build                 # data rules, types, bundle
check book     npm run qa:book               # one page per prediction, anchors, figures
check evidence npm run qa:evidence           # evidence and exhibits
check markets  npm run qa:markets            # market feed, offline fixtures
check views    node --import tsx --test qa/views.test.tsx qa/odds.test.tsx   # routes, selectors, odds charts
check score    npm run score                 # track record still computes
check deploy   "$PY" qa/deploy.test.py       # the server's update script retries a failed build

failed=0
for i in "${!pids[@]}"; do
  if wait "${pids[$i]}"; then echo "PASS  ${names[$i]}"
  else echo "FAIL  ${names[$i]}"; failed=1; bad+=("${names[$i]}"); fi
done
for name in "${bad[@]:-}"; do
  [[ -n "$name" ]] || continue
  echo; echo "--- $name"
  grep -E '^ *not ok' "$LOGS/$name.log"     # every failed test by name, so a new one cannot hide behind an old one
  grep -A 12 -E '^not ok|error|Error|FAIL' "$LOGS/$name.log" | head -40 || tail -20 "$LOGS/$name.log"
done
if ((failed)); then echo; echo "Full logs: $LOGS"; else rm -rf "$LOGS"; fi
exit "$failed"
