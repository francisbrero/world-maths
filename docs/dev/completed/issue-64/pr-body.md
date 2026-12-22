## Summary

Closes #64. Four explorables from the game cards catalogue: `graph-walk`, `sequence-grower`, `series-sum` and `signed-numbers`. Each one has a hands-on interactive mode for the Try it step and a still figure mode for story beats and tap questions, plus a `validate(params)`, tests for its maths and its interaction, and one line in the registry. Rebased on #74 to #81; registry lines are in catalogue order.

Every figure is a single 3:2 SVG that fills #62's frame exactly. A tap hotspot at a graph node's `x` and `y` lands on that node: the hotspot centres matched the node dots to the pixel at 1280x800 and 390x844.

**What each widget does**

- **`graph-walk`:** the player taps a starting point, then taps bridges (or edges) to cross them. Only edges touching where the walker stands are live. Each node carries a degree badge, filled terracotta when odd, and the status line reports stuck or done. Undo and Start again are there. Twin bridges bow apart. `backdrop: 'konigsberg'` draws the river, its island and its two arms. Keyboard: Tab to a point or bridge, Enter or Space to act; after each move, focus goes to the next live bridge.
- **`sequence-grower`:** Back and Next term, with a picture for each term:
  - fibonacci: squares in a spiral with quarter arcs;
  - pascal: the triangle, rows still to come drawn faint;
  - partitions: one dot diagram per partition;
  - bernoulli: exact fractions on tiles;
  - primes: rows of ten, primes circled and the other numbers struck out.

  Under the picture are the terms so far as chips and a one-line rule.
- **`series-sum`:** the partial sums are plotted against the number of terms, with the limit as a dashed terracotta line. A range slider and an Add a term button set the count. The readout shows the latest term as written in the series, the sum, the target and the gap, each to 10 decimals.
- **`signed-numbers`:** a number line where the total is drawn as unit tokens from zero (fortunes solid, debts hollow), and the last step as an arrow. The player picks Add, Take away or Multiply by and an amount on a slider, then presses "Work out 3 − (−5)". The readout gives the equation and Brahmagupta's wording, e.g. "A debt of 2 minus a debt of 5 makes a fortune of 3." A step that would leave the line is refused, with the reason.

**The maths is computed, not typed in.** Graph degrees, connectedness and Euler's 0-or-2-odd rule; the Fibonacci tiling; Pascal rows; integer partitions, both listed and counted; Bernoulli numbers as exact BigInt fractions from the recurrence; primes. Series sums use compensated (Neumaier) summation, and the gap is taken against π and π²/6 held as a double plus its remainder, so the last of the 10 decimals shown is right.

**Shared files touched:** `src/engine/explorables/index.ts` (four registry lines) and `docs/game-cards.md` (a short widget-notes section for content writers: coordinates, optional params, caps, the two π series).

## Screenshots

1280x800 and 390x844, headless Chrome, reduced motion on. The gallery page that mimics the card panel and the 3:2 frame is not committed. **The in-card shots used explorables, figure beats and a tap question added to the Ancient level locally; no content ships in this PR.**

| Widget | Laptop, interactive | Laptop, figure | Phone, interactive | Phone, figure |
|---|---|---|---|---|
| graph-walk | ![laptop-graph-walk-interactive](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/laptop-graph-walk-interactive.png?raw=true) | ![laptop-graph-walk-figure](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/laptop-graph-walk-figure.png?raw=true) | ![phone-graph-walk-interactive](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-graph-walk-interactive.png?raw=true) | ![phone-graph-walk-figure](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-graph-walk-figure.png?raw=true) |
| sequence-grower | ![laptop-fibonacci-interactive](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/laptop-fibonacci-interactive.png?raw=true) | ![laptop-fibonacci-figure](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/laptop-fibonacci-figure.png?raw=true) | ![phone-fibonacci-interactive](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-fibonacci-interactive.png?raw=true) | ![phone-fibonacci-figure](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-fibonacci-figure.png?raw=true) |
| series-sum | ![laptop-madhava-interactive](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/laptop-madhava-interactive.png?raw=true) | ![laptop-madhava-figure](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/laptop-madhava-figure.png?raw=true) | ![phone-madhava-interactive](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-madhava-interactive.png?raw=true) | ![phone-madhava-figure](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-madhava-figure.png?raw=true) |
| signed-numbers | ![laptop-signed-interactive](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/laptop-signed-interactive.png?raw=true) | ![laptop-signed-figure](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/laptop-signed-figure.png?raw=true) | ![phone-signed-interactive](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-signed-interactive.png?raw=true) | ![phone-signed-figure](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-signed-figure.png?raw=true) |

The other sequences, on a phone:

| pascal | partitions | bernoulli | primes |
|---|---|---|---|
| ![phone-pascal-interactive](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-pascal-interactive.png?raw=true) | ![phone-partitions-interactive](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-partitions-interactive.png?raw=true) | ![phone-bernoulli-interactive](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-bernoulli-interactive.png?raw=true) | ![phone-primes-interactive](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-primes-interactive.png?raw=true) |

In the real card:

| Try it | Figure beat in #62's frame | Tap question over the bridges |
|---|---|---|
| ![laptop-card-try-it-graph-walk](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/laptop-card-try-it-graph-walk.png?raw=true) | ![laptop-beat-figure-primes](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/laptop-beat-figure-primes.png?raw=true) | ![laptop-tap-graph-walk](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/laptop-tap-graph-walk.png?raw=true) |
| ![phone-card-try-it-signed-numbers](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-card-try-it-signed-numbers.png?raw=true) | ![phone-beat-figure-signed-numbers](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-beat-figure-signed-numbers.png?raw=true) | ![phone-tap-graph-walk](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/phone-tap-graph-walk.png?raw=true) |

Keyboard focus on a live bridge: ![laptop-graph-walk-keyboard](https://github.com/francisbrero/world-maths/blob/dd694c7788025589cafef426492b553f06fadf66/docs/dev/completed/issue-64/evidence/laptop-graph-walk-keyboard.png?raw=true)

## Decisions I made (change any)

1. **`madhava-pi` is the fast series** π = √12 × (1 − 1/(3·3) + 1/(5·3²) − …). `leibniz-pi` is 4 − 4/3 + 4/5 − …. The catalogue lists them as two series, and eras.md credits Madhava with π to 11 decimal places: the √12 series reaches that at 22 terms, which the slow one never does in practice. The slow series is also Madhava's (the Madhava–Leibniz series); content may want to say so.
2. **graph-walk coordinates:** `x` and `y` run from 0 to 100 across and down a 3:2 drawing in both modes. With the Königsberg backdrop the land sits at north (40, 12), south (40, 88), island (35, 50) and east (80, 50), as docs/game-cards.md now says.
3. **graph-walk start:** the player taps a starting point first. Degree badges show in interactive mode and are off in figures unless `showDegrees` is set, so a figure doesn't give away a tap question. Added optional params: `showDegrees` and per-node `labelSide`.
4. **sequence-grower:** `terms` is how far the player can step. The figure shows all of them; interactive starts at term 1. Caps keep the pictures readable: fibonacci 20, pascal 12, partitions 8, bernoulli 12, primes 25.
5. **Bernoulli numbers** use B₁ = −1/2 and skip the zero odd ones (B₃, B₅, …). A line under the chips says so.
6. **series-sum** starts at 1 term; the figure shows 12.
7. **signed-numbers:** operations default to all three. A multiply-only line starts at 1, because every product of 0 is 0, and `validate` rejects start 0 with multiply alone. Added optional params: `start` and `example` (the hop the figure draws). `onInteract` fires on the first worked step, not on moving the slider.
8. **No person or place in engine text.** Series and sequences show their formulas; labels come from params.
9. **No committed gallery.** Sibling sessions could have collided on one; #80 has since added a dev gallery.

## Evidence

- **`npm run verify`** → pass, 865 tests, on origin/main at 45b12a7.
- **Maths** → pass, checked against independent values:
  - Königsberg degrees are 5, 3, 3, 3, and no walk crosses all seven bridges, both by the degree rule and by trying every walk from every start. An eighth bridge between two odd banks makes a walk exist.
  - Fibonacci squares fill an F(n) by F(n + 1) rectangle with no overlap, and the spiral joins up.
  - Pascal rows equal C(n, k).
  - p(1..10) = 1, 2, 3, 5, 7, 11, 15, 22, 30, 42, and p(100) = 190569292.
  - B₁₂ = −691/2730 and B₂₀ = −174611/330.
  - There are 25 primes below 100.
  - Leibniz sums are 4, 8/3, 52/15, then within 4/(2n + 1) of π.
  - The √12 series gives π to 11 decimals at 22 terms, not 21.
  - Basel leaves a gap between 1/(n + 1) and 1/n.
  - The Leibniz gap after 1000 terms shows as 0.0009999998; plain double sums would give …997.
  - Brahmagupta's rules hold, and there is never a −0.
- **Interaction** → pass. Start, cross, blocked, stuck, done, undo, keyboard with focus kept on a live control, `onInteract` once. Next and Back bounds. Slider and Add a term. Operation buttons, the amount slider and the out-of-range refusal. Figures have no controls, are aria-hidden and 3:2. Empty `{}` params render the placeholder in both modes.
- **The tests catch breakage.** Each break was made on purpose and failed the suite:
  - dropping the connectedness check;
  - a sign error in the Bernoulli recurrence;
  - subtraction as addition;
  - no focus move after a keyboard step;
  - a wrong √12 term.
- **In the browser** → every figure measured 447x298 (laptop) and 358x239 (phone), the frame's size. There were no console errors.
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: L. About 2,800 lines of widget code and CSS and 880 test lines, all in four new folders under `src/engine/explorables/`, plus four registry lines and the docs note.

## Review

One round with `hg:code-reviewer` (Codex), MATERIAL_FINDINGS true. It confirmed the maths and found no person or place named in engine text.

- **Fixed:** a multiply-only line started at 0, so every product stayed 0.
- **Fixed:** a blocked edge's hit area could cover a live edge and swallow taps. Only live edges take pointer events now.
- **Fixed:** the "Off by" readout was one unit off in its last decimal after many terms. Compensated sums and a split limit fix it, with a test.
- **Fixed:** number-line end labels could crowd a neighbour, e.g. on range [-16, 16]. Labels are now placed with a minimum gap, tested on five ranges.
- **Answered:** proof that the tests fail on breakage, listed under Evidence.
- **Declined:** folding the four suites' registry and placeholder checks into one shared test. Each widget folder stays self-contained, like the sibling widget folders.

## Known limits and follow-ups

- Partitions stop at 8 and the dot diagrams get small there: 22 diagrams in the 3:2 frame.
- The story-beat stand-in that #61 shipped cropped tall figures. #62 and #80 replaced it with the 3:2 frame, and these figures now fill that frame.

## Rollback

Revert the merge commit. No content or saved progress depends on it yet.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
