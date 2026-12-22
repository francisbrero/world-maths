## Summary

Closes #63. **Complete for this slice.** Four widgets from the docs/game-cards.md catalogue, each in its own folder under `src/engine/explorables/`, with an interactive mode for Try it, a figure mode for story beats and tap questions, a `validate(params)`, and tests for the maths and the interaction. Each one is a single line in the registry.

- **polygon-squeeze:** polygons inside and outside a circle of diameter 1. You change the number of sides with a slider, ÷2 and ×2 buttons, or jump buttons from `marks`. The two perimeters squeeze π, and the digits both bounds share are marked (at 96 sides, `3.14103 < π < 3.14272`, so π = 3.14…). A magnifier lens shows the gap, which is far too small to see at full size (zoom ×291 at 96 sides).
- **fraction-approx:** pick a denominator and see the closest fraction to π, √2 or a number. A bar chart shows how close every denominator gets on a log scale. "Find a closer one" jumps to the next denominator that does better, and the digits the fraction shares with the target are marked.
- **unit-circle:** turn the angle by dragging the point, with the slider or with the buttons. The half-chord R sin θ is drawn in terracotta, a plot beside it puts the value on a curve, and an optional sine table fills in as you visit each step.
- **number-bases:** type a number or nudge it with buttons or arrow keys. It is shown as Babylonian wedges (empty places as dotted gaps), Egyptian hieroglyphs, Roman numerals, Hindu–Arabic and binary, each with a reading such as `1,1,1 = 1×3600 + 1×60 + 1`. After the first nudge, the places that changed flash.

All four are drawn in SVG with the atlas tokens and Fraunces labels. Each calls `onInteract` once, on the first real change. Live values are announced politely, and animations are off under reduced motion. In figure mode a widget draws one SVG with a 3:2 viewBox, so it fills the 3:2 frame from #75 and #76 exactly and the same way on every render. Tap hotspots, which are percentages of that frame, therefore land where the author put them.

**What else changes**
- `src/engine/explorables/index.ts`: four registry lines, in catalogue order alongside #77, #78 and #79.
- `src/engine/explorables/figureViewBox.ts`: the 3:2 helper, with a test that renders each of the four figures twice.
- `src/engine/explorables/gallery/`: a dev-only page at `/src/engine/explorables/gallery/` under `npm run dev`. It is not in the build and shows every widget that has sample params, in both modes.
- `src/engine/visuals/validateVisual.test.ts`: its polygon-squeeze figure now uses valid catalogue params (`minSides: 6, maxSides: 96`). Before this PR it relied on the placeholder accepting anything.

## Decisions I made (change any)

1. **One PR for four widgets.** That is XL by line count (about 2,100 production lines). The issue bundles the four, each sits in its own folder, and nothing else is shared.
2. **Bounds round outward.** The lower bound is rounded down and the upper up, so the inequality on screen is always true. Decimals grow from 5 to 9 as the bounds close (24,576 sides gives 3.1415926…).
3. **A highlight must be the closest fraction for its denominator.** validate() rejects one that isn't, for example 256/81 for π, because the widget only ever shows the closest fraction.
4. **"None closer from 113 to 120".** The button searches larger denominators, and the label says exactly that.
5. **Optional params beyond the catalogue**, which the contract allows: polygon-squeeze `sides`; fraction-approx `denominator`; unit-circle `radius` (whole-number values from 100 up, so 3438 works) and `angle`; number-bases `max` (default 9999, at most 9,999,999, where the Egyptian signs stop).
6. **unit-circle covers 0° to 90°.** `stepDegrees` must divide 90 (for example 3.75, 5 or 15), with at most 96 rows.
7. **number-bases starts at 1.** There is no zero, Roman numerals stop at 3999 with a note, and the Egyptian signs are drawn as simple ink glyphs: stroke, hobble, coil of rope, lotus, finger, tadpole and kneeling god.
8. **Logarithmic sliders.** When a range covers more than 300 values (for example 6 to 24,576 sides), the slider uses a log scale. Arrow keys still move one value at a time, and a drag never jumps back.

## Evidence

Headless Chrome (playwright-core with local Chrome) against `npm run dev` at 1280x800 and 390x844, with the phone run as a touch device.

| Widget | Laptop, both modes | Phone, interactive | Phone, figure |
|---|---|---|---|
| polygon-squeeze | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/laptop-polygon-squeeze.png?raw=true" width="300"> | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/phone-polygon-squeeze-interactive.png?raw=true" width="140"> | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/phone-polygon-squeeze-figure.png?raw=true" width="140"> |
| fraction-approx | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/laptop-fraction-approx.png?raw=true" width="300"> | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/phone-fraction-approx-interactive.png?raw=true" width="140"> | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/phone-fraction-approx-figure.png?raw=true" width="140"> |
| unit-circle | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/laptop-unit-circle.png?raw=true" width="300"> | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/phone-unit-circle-interactive.png?raw=true" width="140"> | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/phone-unit-circle-figure.png?raw=true" width="140"> |
| number-bases | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/laptop-number-bases.png?raw=true" width="300"> | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/phone-number-bases-interactive.png?raw=true" width="140"> | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/phone-number-bases-figure.png?raw=true" width="140"> |

In the real card (main with #74, #75 and #76), using a temporary level edit that is not committed:

| Story beat, laptop | Try it, laptop | Story beat, phone | Try it, phone |
|---|---|---|---|
| <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/card-laptop-beat-polygon-squeeze.png?raw=true" width="220"> | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/card-laptop-try-it-fraction-approx.png?raw=true" width="220"> | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/card-phone-beat-number-bases.png?raw=true" width="110"> | <img src="https://github.com/francisbrero/world-maths/blob/0916ca71ce56ff0701d1f5ce9b78fe4d369bb18f/docs/dev/completed/issue-63/evidence/card-phone-try-it-unit-circle.png?raw=true" width="110"> |

- **Maths:** checked by tests.
  - At 96 sides the bounds show 3.14103 and 3.14272, strictly inside 3 10/71 and 3 1/7.
  - The trig bounds equal the doubling recurrence from the hexagon, which never uses π, to 1e-12 from 6 up to 24,576 sides.
  - The best approximations of π up to 120 are confirmed by brute force.
  - The √2 records run 3/2, 4/3, 7/5, 17/12 … 239/169, and 1;24,51,10 is the closest fraction with denominator 60³.
  - The half-chords match the law of cosines. With R = 3438 the table starts 225, 449, 671, 890.
  - Roman numerals round-trip from 1 to 3999, and base 60 round-trips.
- **Interaction:** slider, buttons, arrow keys and typing change the readout. `onInteract` fires once, checked right after the first change. Figure mode has no controls and renders the same twice.
- **Tests catch breaks:** nine deliberate breaks each made their suite fail: a wrong bound, `onInteract` firing every time, a wrong numerator, a wrong "next closer", a wrong sine, a table that doesn't fill, a missing CM, wrong Egyptian counts, and `max: 1` accepted.
- **Fit in the card:** each figure fills the 3:2 frame exactly, measured at 447x298 on a laptop and 358x239 on a phone.
- **Keyboard, touch and motion:** arrow keys on every slider, ArrowUp and ArrowDown in the number field, a tap on the circle and on the chart, a mouse drag on a log slider (values only go up), and no animation under reduced motion.
- **`npm run verify` passes** (769 tests) after rebasing on #79. There is no CI in this repo, so this local run is the gate.

Size: XL by numstat, about 2,100 production lines in 25 files plus about 600 lines of tests. Production lines include the CSS.

## Review

`hg:code-reviewer` (Codex), two rounds. All findings are in `docs/dev/completed/issue-63/context.md`.
- Round 1 fixed:
  - Figures were clipped in the card. They now fill the 3:2 frame.
  - "None closer" could be wrong.
  - Log sliders could get stuck on a single arrow step.
  - The polygon crop assumed the fewest sides is the widest.
  - Halving rounded odd counts. It is now disabled for odd counts.
  - Digits could round instead of cut.
  - number-bases accepted `max: 1`.
  - The tests checked `onInteract` too late.
- Round 2 fixed:
  - The "None closer" wording.
  - A decimal target such as 9.2 showed as 9.1999….
  - Log sliders bounced during a drag.
- Round 2 accepted: the shared figure test repeats each suite's "no controls" check. The suites also check each widget's own label.

## Known limits and follow-ups (not blocking)

- **Values that may not match a historical table:** unit-circle computes modern values and rounds them, so a few can differ by 1 from a historical table. With R = 3438, 26°15′ gives 1521 where Aryabhata's table has 1520, and 60° gives 2977 where it has 2978. Content should not claim the widget shows a historical table digit for digit.
- **Gallery crash:** another widget crashes in the gallery with empty params (`input is not iterable`). The gallery now lists only widgets that have samples. The catalogue says an unknown kind never crashes, but this one is a registered widget given no params.

## Rollback

Revert the merge commit. No saved progress is involved.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
