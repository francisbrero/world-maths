# Issue #63 context

## Decisions

- Worktree: accepted the session's worktree, branch feat/issue-63-widgets-1 from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- One PR for the four widgets, as the issue bundles them, though the line count is XL: each widget is a self-contained folder; the only shared lines are four registry entries and a 15-line figureViewBox helper. decided by: launch brief (one issue, one PR)
- polygon-squeeze: circle of diameter 1, so the perimeters are the bounds on π; the lower bound is rounded down and the upper rounded up, so the shown inequality is always true; decimals grow from 5 to 9 as the bounds close; a magnifier lens shows the gap (zoom ×N). Halve and double buttons, slider on a log scale above 300 values. Optional param `sides` (start and figure). decided by: default
- fraction-approx: the fraction for each denominator is the closest one (numerator = round(target × den)); validate() rejects a highlight that is not that fraction (e.g. 256/81 for π); "Find a closer one" jumps to the next denominator that beats the current fraction. Optional param `denominator`. decided by: default
- unit-circle: angles 0° to 90°; the table fills as the player visits each step; optional `radius` (whole-number values when 100 or more, so content can use 3438) and `angle`. Values are computed and rounded today, so a few may differ by 1 from a historical table (e.g. 26°15′ gives 1521, Aryabhata's table has 1520). decided by: default
- number-bases: numbers 1 to `max` (default 9999, at most 9,999,999 where Egyptian signs stop); no zero; Roman stops at 3999 with a note; Babylonian empty places drawn as dotted gaps; optional `max`. decided by: default
- Figure mode draws one SVG with a 3:2 viewBox, so it fills the 3:2 frame of story beats (#62) and tap questions (#68) exactly, the same on every render. decided by: coordinator notes on #75 and #76
- A dev-only gallery page at /src/engine/explorables/gallery/ (not in the build), with sample params per widget. decided by: issue ("only if it's cheap")
- src/engine/visuals/validateVisual.test.ts: its polygon-squeeze figure now has catalogue-valid params (minSides 6, maxSides 96); it relied on the placeholder accepting anything. decided by: default

PR: https://github.com/francisbrero/world-maths/pull/80

## Gates

Gate 1: not asked (background session); requirements taken as written
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: none. Base: main (rebased on #74, #75, #76)
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Background session; CLAUDE.md keeps plans short; the widgets are independent, contract-defined leaves.

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: true
- [high] figure clipped in the card frame -> fixed: 3:2 viewBox (figureViewBox) fills the frame; checked in the card at 447x298 and 358x239
- [high] "None closer up to N" could be false (114 -> 377/120 is closer) -> fixed: compares with the current fraction's error; test added
- [high] log-scale slider stuck on one arrow step -> fixed: moves by one when the step rounds back; tests added for both widgets
- [major] polygon crop assumed minSides is widest -> fixed: crop covers every count up to 200
- [major] Halve rounded odd counts -> fixed: disabled for odd counts; test added
- [major] truncated() could round -> fixed: fraction digits by exact long division; test with 13939/4437
- [major] number-bases accepted max 1 -> fixed: max at least 2
- [major] onInteract count asserted only after two changes -> fixed in all four suites
- [major] no break check -> done: 9 deliberate breaks (bounds, onInteract once, closest numerator, next closer, sine, table fill, Roman CM, Egyptian counts, max) each failed its suite

Round: 2/2 (fixes only)
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: true
- [high] "None closer up to N" still ignored smaller denominators (at 377/120, 355/113 is closer) -> fixed: the label reads "None closer from <den> to <max>", which is what the button searches
- [high] a decimal target such as 9.2 showed 9.1999999999 beside an exact 46/5 -> fixed: truncated() starts from the shortest decimal for the double; tests for 9.2 and 1e-8
- [major] the one-step nudge made log-scale drags bounce -> fixed: the thumb keeps its own position in state; nudge only on a single step; tests drag forward through 40 positions and check the values never go back; checked in Chrome with a mouse drag
- [major] the "no controls" check is repeated in figureViewBox.test.tsx and each suite -> accepted: the suites also check each widget's own figure label; the shared test adds the 3:2 and same-on-rerender checks
- [major] (unverified, process) record of breaks for the new tests -> accepted: the 9 breaks above are recorded; the new 3:2, log-slider and halving tests were each seen failing before their fix
Converged: the round cap (2) is reached; no finding left open.

Rebased on #77, #78, #79: registry keeps every widget, in catalogue order. The gallery now lists only widgets with sample params (another widget crashed on empty params there; that widget is not this PR's).

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Test Evidence

- npm run verify: pass, 769 tests (check, tests, build), after rebasing on #79.
- Maths tests: 96-gon bounds 3.14103 and 3.14272 inside 3 10/71 and 3 1/7; trig bounds equal the hexagon doubling recurrence (no π) to 1e-12 for 6 to 24,576 sides; 24,576 sides settle 3.1415926; π best approximations to 120 by brute force; √2 records 3/2 … 239/169; 1;24,51,10 is the closest fraction with denominator 60³; half-chords against the law of cosines; R = 3438 table starts 225, 449, 671, 890; Roman round trip 1 to 3999; base 60 round trip.

## Story Evidence

- npx vite, playwright-core with local Chrome headless, 1280x800 and 390x844 (phone as touch device). Gallery: each widget in both modes after an interaction (evidence/laptop-*.png, phone-*-interactive.png, phone-*-figure.png, laptop-polygon-squeeze-24576.png).
- Real card (main with #74/#75/#76) with a temporary, uncommitted level edit: figure beats fill the 3:2 frame exactly (svg 447x298 in a 447x298 frame on laptop, 358x239 on phone, all four widgets); Try it shows the widget and the takeaway after the first interaction (evidence/card-*.png).
- Keyboard: arrow keys on each slider, ArrowUp/Down in the number field, Tab to buttons. Touch: tap on the unit circle and on the fraction chart. Reduced motion: animations resolve to none.

## Docs Impact

- docs/game-cards.md: N/A, the params match the catalogue; optional params added per "widgets may add optional params" (listed in the PR).
- storyline.md: N/A, no decision changes.

## Size

Measured: XL by numstat, about 3,300 lines in src (about 2,100 production lines in 25 files, the rest tests), plus evidence PNGs. Kept as one PR (see Decisions).
