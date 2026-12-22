# Issue #89 context

## Decisions

- Worktree: the session's own worktree, branch fix/issue-89-figures-1 from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- fraction-approx: every chart label (current and highlights) is placed by one helper that moves it in from the edge just enough, with a width estimate of 0.62 em a character (Chrome measures 0.51 em for 355/113, so it errs wide). On the left it stops at the y-axis tick labels. A highlight label is dropped only when its fitted box would overlap one already placed; before, any highlight within 44 units of the current bar went unlabelled. decided by: default
- number-bases figure: a fixed 600 x 400 grid (3:2), rows sharing the height, system names in a left column. Each numeral (base-60 digit, Egyptian sign group, Roman place, digit, bit) gets its own column, c = min(96, 392 / m), right-aligned so the ones line up. Egyptian and Roman rows get one column per power of ten, so M sits over the 1 of 1202 and the empty tens column is blank. Glyphs and numerals scale to the row height (at most 64 units) and their column, one size per row. decided by: default (issue: "space them so each numeral can be a tap target")
- number-bases hotspots: the formula is in docs/game-cards.md (Widget notes: number-bases figure). Up to five numerals a row, each is 44px or more on a 358px phone frame; rows of six or more (long binary, numbers past 99,999) are too tight for a hotspot per numeral, which the docs say. decided by: default, after review
- signed-numbers: the figure always writes its example as a caption over the line, for every operation, using the interactive readout's own equation(): "−3 × 2 = −6" (brackets only round a negative second number), not the issue's "(−3) × 2 = −6". decided by: default (consistency with the readout)
- sequence-grower partitions: kept the cap at 8 and laid the diagrams out larger instead: each diagram is as wide as its largest part and as tall as its number of parts, in shelves in the usual order (largest part first); a binary search on dot size with a DP over shelf breaks picks the biggest dots that fit. At n = 8 the dot spacing goes from 5.44 to 8.97 units (+65%). Labels (n ≤ 5) sit above each diagram. Dot size capped at 20 (was 18). The same layout serves interactive mode. decided by: default (issue: "lay them out larger or cap the figure lower")
- Gallery samples for the four widgets stay uncommitted (shared dev file). decided by: default

## Gates

Gate 1: not asked (background session); requirements taken as written, size M (four widgets)
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: none. Base: main
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Background session; each change is a small, self-contained figure fix (CLAUDE.md: keep plans short).

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: true
- [high] number-bases rows of 6+ numerals (binary 3661: 12 bits) are under 44px per column → partly fixed: the docs now say where hotspots stop fitting (five numerals and under fit, 47px at five), and a test pins both sides. A row of 12 bits can't hold twelve 44px targets in a 358px frame, so per-numeral hotspots on such rows are left out by rule, not by layout.
- [high] screenshots must be attached → in evidence/ and the PR body.
- [major] label-fit test was circular (it used the production width estimate) → fixed: it uses the width measured in Chrome; a mutation to 0.2 em fails 4 tests.
- [major] number-bases position test read data-x/data-y → fixed: it reads the drawn text x/y and the glyph transform; moving glyphs 10 units fails 3 tests.
- [major] viewBox test duplicated constants → changed to the literal 600 x 400 the documented formula assumes.
- [major] partition threshold 8.5 was a magic number → it is now 1.5 × the old grid's dot, computed in the test.
- [major] fraction-approx labels near d = 1 could run into the y-axis ticks → fixed: labels stop at PLOT.left − 4, test checks left of every label is past the ticks.
- [minor] Roman past 3999 is one dash in the ones column → documented.
Converged at: fixes verified by tests; no second round.

## Verification

- npm run verify: pass, 973 tests, after rebasing on origin/main at 672cd0a (#97 to #103).
- Deliberate breaks, each failing the suite: fitLabel returning x unchanged (3 failed), no caption (5), numerals laid left to right from LEFT (4), label width at 0.2 em (4), glyphs moved 10 units (3), shelves stacked with no gap (2).
- Browser: npx vite and playwright-core driving local Chrome headless at 1280x800 and 390x844 (phone at 2x, touch), reduced motion. Gallery figure frames (uncommitted samples) before and after, every text element inside the frame after (355/113 at maxDenominator 113 ran 11px past the edge before). Real card: Babylon, Jiankang, Bhillamala, Pisa and Madras figure beats and the Madras Try it at step 8, every figure SVG 447x298 (laptop) and 358x239 (phone), no console errors. getBBox: every number-bases numeral is centred on its documented column and stays inside it; names end at x 171, before the first column at 184.

## Evidence

- evidence/after-laptop-card-babylon-number-bases.png
- evidence/after-laptop-card-bhillamala-signed-numbers.png
- evidence/after-laptop-card-jiankang-fraction-approx.png
- evidence/after-laptop-card-madras-partitions.png
- evidence/after-laptop-card-pisa-number-bases.png
- evidence/after-laptop-fraction-approx-113.png
- evidence/after-laptop-number-bases-all-3661.png
- evidence/after-laptop-number-bases-babylon-3661.png
- evidence/after-laptop-partitions-8.png
- evidence/after-laptop-signed-multiply.png
- evidence/after-phone-card-babylon-number-bases.png
- evidence/after-phone-card-bhillamala-signed-numbers.png
- evidence/after-phone-card-jiankang-fraction-approx.png
- evidence/after-phone-card-madras-partitions-try-it.png
- evidence/after-phone-card-madras-partitions.png
- evidence/after-phone-card-pisa-number-bases.png
- evidence/after-phone-fraction-approx-113.png
- evidence/after-phone-number-bases-all-3661.png
- evidence/after-phone-number-bases-babylon-3661.png
- evidence/after-phone-partitions-8.png
- evidence/after-phone-signed-multiply.png
- evidence/before-laptop-card-babylon-number-bases.png
- evidence/before-laptop-card-bhillamala-signed-numbers.png
- evidence/before-laptop-card-madras-partitions.png
- evidence/before-laptop-card-pisa-number-bases.png
- evidence/before-laptop-fraction-approx-113.png
- evidence/before-laptop-number-bases-all-3661.png
- evidence/before-laptop-number-bases-babylon-3661.png
- evidence/before-laptop-partitions-8.png
- evidence/before-laptop-signed-multiply.png
- evidence/before-phone-card-babylon-number-bases.png
- evidence/before-phone-card-bhillamala-signed-numbers.png
- evidence/before-phone-card-madras-partitions-try-it.png
- evidence/before-phone-card-madras-partitions.png
- evidence/before-phone-card-pisa-number-bases.png
- evidence/before-phone-fraction-approx-113.png
- evidence/before-phone-number-bases-all-3661.png
- evidence/before-phone-number-bases-babylon-3661.png
- evidence/before-phone-partitions-8.png
- evidence/before-phone-signed-multiply.png
