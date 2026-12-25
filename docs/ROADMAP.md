# Roadmap

Where the project goes next. Written 24 December 2026; it replaces the October list, which is in this file's git history.

The site now reads well. The next step is to make the forecast **catchable sooner, drawn from real measurements, and playable as one connected century**. Five bets, built in four waves.

[PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md) outrank anything here: three views and one drawer, no source no change, the record is never tidied, the phone comes first.

## Where it falls short

Counted from `data/` and the code on 24 December 2026.

| Promise | Today |
| --- | --- |
| People can catch it being wrong | No scored line's window closes before the end of 2028. Five close that year and 14 by the end of 2030. The rules then wait one more year before calling a miss, so the first miss cannot be recorded before the end of 2029. |
| Figures are drawn from data | `data/` holds one measured year-by-year series, Arctic ice. The seven metrics have six measured points between them. |
| Every page has its own figure | Eight pages draw their own odds a second time, as dots. The fossil CO₂ page draws temperature. |
| The century forks in 2039 | Choosing a path changes no line's odds. None of the 16 scored lines dated after 2039 has odds per path. |
| Lines lead to each other | 62 of the 72 links say only "related", and none carries a number. |
| Every number has a source | Nine lines cite none. |

## The five bets

### 1. Stepping stones

Small dated questions that sit under a line and come due within months. The raw material is written: the lines hold 150 signals and 59 unfinished milestones, almost all without a deadline or odds. "Long March 10 reaches orbit" becomes "by 30 June 2027, at some stated odds, counted this way".

Twelve new ones a quarter, each due by the end of the next quarter, would bring 36 due in 2027 and 84 by the end of 2028, against none and five now.

![Predictions due by the end of each year: 0, 5, 9, 14 and 20 today, against 36, 84, 132, 180 and 228 stepping stones](images/roadmap/grades.png)

- They live in the line's drawer and in This week. They are not lines and do not get pages, so the line count stays where it is.
- Each has a frozen test, odds, a due date and a source, under the same rules as a line. A miss stays visible.
- **Scoring needs the maintainer's decision first.** The proposal is a third number of their own, never mixed into the founding or strict score, written into `CHECKIN.md` before any code.

### 2. The record behind every bet

Where a line rests on something measured, its page shows the measurement running up to the shaded window it has to hit. The reader sees the size of the bet without reading.

| Now | Proposed |
| --- | --- |
| ![The CO₂ page today, drawn as temperature stripes](images/roadmap/record-now.png) | ![Mock-up: measured emissions from 1950 to 2025, with the 2030–33 window shaded](images/roadmap/record.png) |

- One format, `data/series/<id>.json`: source, edition, licence, date retrieved, SHA-256 of the source file, unit, points. It generalises `data/exhibits/`.
- `npm run series:pull` fetches; a person or the check-in reviews the diff and commits it. Nothing is fetched while someone reads.
- First six: fossil CO₂, temperature, life expectancy, US data-center power, the SOX index, AI capability. Then every line that has an honest series. Target 20 lines.
- A line with no honest series keeps its milestone ladder. No invented curves.

### 3. Draw a century

Tap once and the site draws one possible century from the forecast's own odds: which lines come true, in order, down the screen. Tap again and it changes. After a few, a reader feels what 57% means, which a percentage alone rarely manages.

![Mock-up: fifty predictions as rows, forty possible centuries as columns, one highlighted](images/roadmap/century.png)

- It takes the cover's place under the title and works on Odds. It starts only on a tap and has a plain-text version of the same result.
- The first version treats lines as independent and says so. The second uses the links in bet 4.
- The draw is seeded, so a century has a link and can be shared.

### 4. A fork that changes things

Give each scored line after 2039 two odds, one per path, and give the strongest links a number: how likely is this if that happened, and if it did not.

- Arithmetic keeps it honest. The two path odds, weighted by the hinge (57/43 today), must average to the published odds, and each linked pair must do the same. The validator refuses a build that contradicts itself.
- The fork page then shows every line that moves, sorted by how far. This is the picture of why the hinge matters.
- These are judgments, each with a written reason. They are never presented as a fitted model, and adding them moves no published odds. Path odds and link numbers are not scored unless the maintainer decides otherwise, in `CHECKIN.md`, first.
- `related` stays allowed for a link we cannot put a number on.

### 5. Rivals on the same line

One row per line with everybody's number: ours, the markets we already track, expert panels, a base rate from history, and other AI models asked the same question on the same day. The widest disagreement comes first.

- 19 lines already have a market, and a figure for it in the evidence section. This extends that figure and brings it to Odds.
- Every line gets a base rate, or a sentence on why there is none.
- The reader can add their own number. It stays in their browser, with no account, and shows how they did when the line resolves.
- A rival never sets our odds. Each vintage freezes the rivals' numbers beside ours, so later everyone can be compared on the same day's view. Scoring rivals, or a reader's own number, is a new scoring rule: the maintainer decides it first, and `CHECKIN.md` changes before any code.
- Asking other AI models needs a key and costs money, so that part waits for the maintainer. Expert panels and Metaculus wait until their reuse terms have been read.

## Order of work

One pull request per item. A wave ends when its gate passes, not on a date.

| Wave | Build | Gate |
| --- | --- | --- |
| **0. Repairs** | The CO₂ page draws emissions. Its reasoning and its test agree on how many falling years count (one says two, the other three), and it says which definition its 2025 figure uses. Sources for the nine lines without any, or a plain statement that there are none. | No page draws the wrong quantity. |
| **1. Catchable** | Series format and the first six series. Twelve stepping stones, once scoring is settled. A due calendar on This week. | A reader can name something the site will be right or wrong about within six months. |
| **2. Connected** | Draw a century, independent first. Path odds for the 16 lines. Numbers on the strongest links. The validator check. The fork page. | Choosing a path visibly moves every line whose two odds differ, and the build refuses odds that contradict each other. |
| **3. Contested** | Base rates. The rivals figure. The reader's own odds. Rivals frozen in vintages. | Every scored line shows at least one number that is not ours, or says why not. |
| **4. Carried** | A static page per line with its own share image. A feed of check-ins. A dated yearly edition to print, first due on 22 October 2027. | A shared line previews as that line, and the feed validates. |

Running through all four:

- **Chapter pictures.** Each chapter opens on the life of a child born in 2026: their age across the bottom, the chapter's lines above it, sized by odds. The last chapter runs past any one life, so its picture passes to their grandchildren, as its pages already do. It replaces a list with one picture, and gives each chapter a tint of its own.
- **Speed.** The main script is 807 kB (224 kB compressed). Measure the first screen on a mid-range phone before wave 1 and hold it under two seconds throughout.
- **Accessibility.** Read the book once with VoiceOver and once with NVDA, on real devices, and fix what that finds.

## Carried over, later and dropped

- **Carried over:** absorbing 2026 into the energy, risk and Clock lines; replacing vendor sources behind a moved line; computing the indicators that can be computed; the adjudication walkthrough before the first grade. These belong to check-ins.
- **Later:** a calibration chart once about 15 questions have resolved, which stepping stones bring years closer; a past edition's odds beside today's; translations.
- **Dropped:** threads as columns in the Overview, which *Draw a century* replaces; choosing a share image by hash, which cannot work because a server never sees the hash.
- **On the October list and not planned here:** one caption format for every figure; the figure above the fold on the smallest phones; a reading time on the cover; a written line budget; the top signal as a question on each page; a "what changed" banner on the cover for a returning reader. Any of them can come back as an issue.

## How this list changes

Open an issue with the *Propose a line* or *Site bug* template, or a pull request against this file. Items move up when a reader asks or a check-in needs them, and come off when done or beaten by a better idea. Reviews that argue with this plan live in [`reviews/`](reviews/).

The mock-ups are drawn from the forecast's own data as of 24 December 2026. The emissions series in them is Our World in Data's CO₂ dataset, from the Global Carbon Project (CC BY 4.0).
