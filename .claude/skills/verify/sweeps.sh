#!/usr/bin/env bash
# Build, serve and run the three browser sweeps side by side. Stops before the sweeps if they would test an old build.
# Usage: bash .claude/skills/verify/sweeps.sh [--block-fonts]      Exit code: 0 = every sweep exited 0, 1 = something failed.
set -uo pipefail
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)" || exit 1
URL=http://localhost:4174/
npm run build || { echo "STOP: the build failed, so the sweeps would test an old one"; exit 1; }
if curl -s -o /dev/null "$URL"; then echo "STOP: port 4174 is taken, so the sweeps would test an old build"; exit 1; fi
node node_modules/vite/bin/vite.js preview --port 4174 --strictPort >/dev/null 2>&1 & PREVIEW=$!     # not npx: the kill must reach the server itself
trap 'kill $PREVIEW 2>/dev/null' EXIT
timeout 20 bash -c "until curl -sf $URL >/dev/null; do sleep 0.3; done" && kill -0 $PREVIEW || { echo "STOP: the preview server did not start"; exit 1; }
export PW_CHROMIUM="${PW_CHROMIUM:-${CHROME_PATH:-}}"     # a cloud session sets CHROME_PATH; empty = Playwright's own browser
node qa/book.mjs "$URL" & B=$!
node qa/overflow.mjs "$URL" & O=$!
node qa/views.mjs "$URL" "$@" & V=$!
failed=0
wait $B; r=$?; echo "book $r"; ((r)) && failed=1
wait $O; r=$?; echo "overflow $r"; ((r)) && failed=1
wait $V; r=$?; echo "views $r"; ((r)) && failed=1
exit "$failed"
