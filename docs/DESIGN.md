# Design

How the site should look and behave, so that a change made in any session feels like the same book. How the code does it is in [architecture.md](architecture.md); the rules that are not negotiable are in [ONBOARDING.md](../ONBOARDING.md), rule 5.

## The feel

An almanac read in the dark: a deep green page, warm cream type, one gold accent, one idea on the screen at a time. Calm, specific, a little old-fashioned. Dark is the design; the light scheme covers the evidence section only.

## Rules

1. **The claim comes first.** Then one sentence, the odds, the figure, and a way to go deeper, in that order on a phone too: the odds are on the first screen of every page. Everything else waits in the drawer.
2. **Every figure is drawn from `data/`.** If it carries no information, it comes out.
3. **One caption per figure,** saying what the figure shows. No disclaimers on the page; the method section says it once.
4. **One way to move.** Three views in the top bar, scrolling inside the book, one drawer per line that is the same everywhere. A new feature fits into one of those.
5. **The phone is the first screen, not the small one.** Nothing scrolls sideways, nothing overlaps, and a finger can hit every control. Text is never set below 11px and sentences are 14px or more; labels inside a drawing count at the size they appear on a phone, where about 10px is the floor.
6. **Motion shows a change.** It starts because the reader did something, and it respects reduced-motion settings.
7. **Colour never carries meaning alone.** Pair it with a word, a number or a shape.

## Shared figures

- **The century map** (`CenturyMap.tsx`) puts every line on one chart, year across and odds up. It is the cover's picture and sits above the Odds list, where filters fade the lines they leave out. The dots are too small to tap, so the whole chart picks the nearest one and the bar below opens it. Crowded dots move sideways only, so the odds are exact and the bar has the year.
- **The odds bar** (`OddsBar.tsx`) is a line's odds as a length out of 100. A white mark shows where they stood when the forecast was written, if they have moved.
- **The check-in strip** (in `ThisWeek.tsx`) has one column per check-in and one arrow per line that moved, so a quiet week still shows its place in the record.

## Tokens

Use the variables in `:root` of [`src/styles.css`](../src/styles.css) and never a raw colour or font in a component.

| Token | For |
| --- | --- |
| `--bg`, `--panel`, `--panel-2`, `--line` | Page, cards, raised cards, hairlines |
| `--fg`, `--muted` | Text, secondary text |
| `--accent`, `--accent-ink` | The one gold accent, and text on it |
| `--good`, `--warn`, `--bad` | Good, caution, bad: grades, confidence, scenarios, indicators |
| `--cool` | Links and market prices |
| `--d-*` | One colour per domain, matched by `DOMAIN_META` in `src/schema.ts` |
| `--display`, `--body`, `--mono` | Headlines, reading text, figures and labels |

## Words on the page

Plain and specific, in whole sentences. A title is the claim as a person would say it; the test carries the precision. Numbers keep their unit. Name the year, not "soon".

## Speed

A page should answer a tap in under 100 ms and the first screen should appear in under 2 seconds on a mid-range phone on 4G. These are targets, not yet measured in CI: when a change could slow the site, measure before and after and put both numbers in the pull request.

## Before a visible change ships

Run `/verify`, look at the desktop and phone screenshots yourself, and attach one to the pull request.
