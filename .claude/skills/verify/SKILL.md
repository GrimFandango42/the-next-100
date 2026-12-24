---
name: verify
description: Prove a change to The Next 100 works before calling it done. Runs every offline check in about ten seconds, then the browser sweeps for anything a reader can see, then tries to break the change. Use before opening or updating a pull request, and when asked whether something works.
---

A change is done when you have watched it work, not when it looks right in the diff. Work through these in order and stop at the first failure you caused.

## 1. Offline checks (always)

```bash
bash .claude/skills/verify/verify.sh
```

It installs packages if they are missing or out of date, then runs the build (data rules, types, bundle), the book, evidence, market and view tests, the scorer and the deploy-script test side by side. One `PASS` or `FAIL` line each; it exits 1 if any failed.

If a check fails, find out whether you caused it by running the same checks on a clean `main`. The copy installs its own packages; do not link yours in, because the install would empty them:

```bash
git fetch -q origin main && B=$(mktemp -d) && git worktree add -q --detach "$B/main" origin/main
bash "$B/main/.claude/skills/verify/verify.sh"; git worktree remove --force "$B/main"
```

Fix what you broke. If it already failed on `main`, say so by name in the pull request; do not hide it, skip it or loosen the test. Never weaken `scripts/validate.ts` to make data pass.

## 2. Browser sweeps (when the change touches `src/`, `index.html`, `public/` or anything a page draws)

Serve the build, then run all three sweeps side by side:

```bash
npm run build
node node_modules/vite/bin/vite.js preview --port 4174 --strictPort > /tmp/next100-preview.log 2>&1 & PREVIEW=$!
sleep 1; kill -0 $PREVIEW || echo "STOP: port 4174 is taken, so the sweeps would test an old build"
timeout 20 bash -c 'until curl -sf http://localhost:4174/ >/dev/null; do sleep 0.3; done'
export PW_CHROMIUM="${PW_CHROMIUM:-${CHROME_PATH:-}}"     # a cloud session sets CHROME_PATH; empty = Playwright's own browser
node qa/book.mjs http://localhost:4174/ & B=$!
node qa/overflow.mjs http://localhost:4174/ & O=$!
node qa/views.mjs http://localhost:4174/ & V=$!
wait $B; echo "book $?"; wait $O; echo "overflow $?"; wait $V; echo "views $?"
kill $PREVIEW     # started without npx, so this stops the server itself
```

Exit 0 is not enough for `book` and `overflow`; read what they print. In `book`, `errs` must be `[]`, `sheet` true and both `sw` numbers the width of the screen: 1440 for `d`, 390 for `m`. Two equal but larger numbers mean the page scrolls sideways. In `overflow`, "worst extra width" and "explore" must be 0. Only `views` fails by itself on everything it checks.

Then open the screenshots in `qa/out/` for the pages you changed, desktop (`d-`) and phone (`m-`), and look at them. Look for anything cut off at the right edge: the book clips content that is too wide, so no sweep reports it. What clean output looks like is in `qa/README.md`. If the web-font host is blocked, run `qa/views.mjs` with `--block-fonts`.

No browser in this session? Say "browser sweeps not run" in the pull request and leave it a draft. Do not report the change as verified.

## 3. Try to break it

Pick the cases that fit the change and check them for real:

- **A line** with two markets (`next-pandemic`), none (`agents-default-knowledge-work`) or an inverted one (`the-silence`).
- **Both paths** after the 2039 fork, and the year at 2026 and at 2200.
- **Old links**: `#story-fusion-net-grid`, `#line-next-pandemic`, an id that does not exist.
- **A returning reader**, whose browser has an older edition stored, and one with storage turned off.
- **The narrowest phone** (iPhone SE) with the longest title in `data/events.json`.
- **Data edits**: put a probability in the wrong tier and confirm the build refuses it. Then read every new `history` entry yourself: the validator does not notice one with an empty `sources` list.

## 4. Report

In the pull request, give the `PASS`/`FAIL` lines as printed, which sweeps ran, what you tried to break and what happened, and anything you could not check. Attach a screenshot for a visible change.
