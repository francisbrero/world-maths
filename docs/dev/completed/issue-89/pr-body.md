## Summary

Closes #89. Four widget figures now fit and fill the 3:2 frame:

- **fraction-approx:** chart labels move in from the edge, so 355/113 at `maxDenominator: 113` shows whole instead of "355/1".
- **number-bases:** the figure fills the frame on a 600 x 400 grid. Each numeral sits in its own column, 96 units wide (57px on a phone), right-aligned so the ones line up. Egyptian and Roman numerals get one column per power of ten, so in 1202 the M sits over the 1. docs/game-cards.md gives the hotspot formula.
- **signed-numbers:** the figure writes its example over the line, e.g. "−3 × 2 = −6".
- **sequence-grower partitions:** the dot diagrams are laid out by their real size in rows, so the 22 partitions of 8 get dots about 65% bigger (spacing 5.4 to 9.0 units). The cap stays at 8.

## Decisions I made

1. **Caption format:** the signed-numbers caption uses the interactive readout's own `equation()`, so it reads "−3 × 2 = −6", not the issue's "(−3) × 2 = −6". Only a negative second number gets brackets. Every figure gets a caption, not only multiplication.
2. **Partitions:** laid out larger rather than capped lower. Each diagram is as wide as its largest part and as tall as its number of parts, in the usual order (largest part first). The program picks the row breaks that give the biggest dots. Labels (n ≤ 5) sit above their diagrams. Interactive mode uses the same layout.
3. **Number-bases columns:** each base-60 digit, Egyptian sign group, Roman place, digit or bit has its own column. Egyptian and Roman rows have one column per power of ten, and a power they write nothing for stays blank, so their numerals line up with the digits. Glyphs scale to the row (at most 64 of 400 units tall) and to their column, one size per row.
4. **Hotspot limit:** with five or fewer numerals in a row, each column is at least 44px on a phone (47px at five). With six or more, the columns are closer than 44px, for example 3661 in binary has 12 bits. The docs say not to put a hotspot on each numeral of such a row. No content does today.
5. **Label overlap:** a fraction-approx highlight label now goes unlabelled only when its fitted box would overlap one already placed. Labels stay clear of the y-axis tick labels on the left.

## Evidence

- **`npm run verify`** → pass, 973 tests, on origin/main at 672cd0a (#97 to #103 merged).
- **Tests added:** label fit, checked against the width Chrome measures for 355/113; captions for add, take away and multiply; the number-bases drawing against the documented hotspot formula, read from the drawn positions; the 44px columns; partition layout bounds, no overlap and order at every n from 1 to 8.
- **The tests catch breakage.** Each of these breaks was made on purpose and failed the suite:
  - no caption;
  - labels left unfitted;
  - the label width estimate cut to 0.2 em;
  - numerals laid left to right;
  - glyphs moved 10 units;
  - partition rows stacked with no gap.
- **In Chrome** (headless, 1280x800 and 390x844 at 2x, reduced motion):
  - Every figure SVG is 447x298 on a laptop and 358x239 on a phone, the frame's size.
  - No text runs outside the frame. Before, 355/113 ran 11px past the edge.
  - Every number-bases numeral is centred on its documented column.
  - No console errors.
- **Before → after, in the 3:2 frame** (laptop | phone):
  - fraction-approx, π to 113: [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-laptop-fraction-approx-113.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-laptop-fraction-approx-113.png) | [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-phone-fraction-approx-113.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-phone-fraction-approx-113.png)
  - number-bases, Babylon card: [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-laptop-card-babylon-number-bases.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-laptop-card-babylon-number-bases.png) | [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-phone-card-babylon-number-bases.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-phone-card-babylon-number-bases.png)
  - number-bases, Pisa card: [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-laptop-card-pisa-number-bases.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-laptop-card-pisa-number-bases.png) | [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-phone-card-pisa-number-bases.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-phone-card-pisa-number-bases.png)
  - number-bases, all five systems: [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-laptop-number-bases-all-3661.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-laptop-number-bases-all-3661.png) | [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-phone-number-bases-all-3661.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-phone-number-bases-all-3661.png)
  - signed-numbers, (−3) × 2: [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-laptop-signed-multiply.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-laptop-signed-multiply.png) | [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-phone-signed-multiply.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-phone-signed-multiply.png)
  - signed-numbers, Bhillamala card: [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-laptop-card-bhillamala-signed-numbers.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-laptop-card-bhillamala-signed-numbers.png) | [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-phone-card-bhillamala-signed-numbers.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-phone-card-bhillamala-signed-numbers.png)
  - partitions of 8: [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-laptop-partitions-8.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-laptop-partitions-8.png) | [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-phone-partitions-8.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-phone-partitions-8.png)
  - partitions, Madras card (p(4) beat, Try it at 8): [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-laptop-card-madras-partitions.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-laptop-card-madras-partitions.png) | [before](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/before-phone-card-madras-partitions-try-it.png) → [after](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-phone-card-madras-partitions-try-it.png)
  - The Jiankang card still reads well: [laptop](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-laptop-card-jiankang-fraction-approx.png), [phone](https://github.com/francisbrero/world-maths/blob/fix/issue-89-figures-1/docs/dev/completed/issue-89/evidence/after-phone-card-jiankang-fraction-approx.png).
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: M. About 410 lines of widget code added and 120 replaced across the four folders, 235 test lines, and a docs note in docs/game-cards.md. No change to content, the registry or types.

## Review

One round with `hg:code-reviewer` (Codex), with material findings. It confirmed the hotspot formula matches the code and found no era, place or person named in engine code.

- **Fixed:** the label-fit test used the code's own width estimate, so it proved nothing. It now uses the width measured in Chrome.
- **Fixed:** the number-bases position test read data attributes. It now reads the drawn text and glyph transforms.
- **Fixed:** labels near denominator 1 could run into the y-axis ticks.
- **Fixed:** the partition threshold is now worked out from the old grid in the test.
- **Fixed:** the viewBox test checks the literal grid the docs assume.
- **Documented:** rows of six or more numerals are too tight for a hotspot on each numeral. A Roman numeral past 3999 is a single dash.

## Rollback

Revert the merge commit. No content or saved progress depends on it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
