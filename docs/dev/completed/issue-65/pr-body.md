## Summary

Closes #65. Four explorables from the game cards catalogue, each in its own folder under `src/engine/explorables/`, registered in `index.ts`. Every widget has an interactive mode for the Try it step, a figure mode for story beats and tap questions, a `validate(params)`, a `math.ts` that computes every number the widget shows, and tests for that maths and for the interaction.

- **`complete-square`**: an x² square with two (b/2)·x rectangles. You drag the second rectangle under the square, then drag the (b/2)² corner into the gap. The steps run down to x: for b = 10, c = 39 that is `x² + 10x + 25 = 39 + 25`, `(x + 5)² = 64`, `x + 5 = 8`, `x = 3`. Both moves also have a button ("Move the rectangle for me", "Fill the corner for me"). Figure mode takes an optional `stage` (start, moved or complete).
- **`log-scale`**: a sliding ruler from 1 to max over a fixed ruler from 1 to max². You drag the slide or the cursor, or use two range inputs. Brackets show the length to a plus the length to b landing on a × b.
- **`coordinate-plot`**: a −5 to 5 grid with one range input per coefficient (line, parabola, circle, cubic). With `showArea`, the signed area from `area[0]` to a movable end is shaded and read off the antiderivative (y = x² from 0 to 2 gives ≈ 2.67). Area below the axis is hatched and counts as negative. For a circle the disc is shaded and labelled πr².
- **`probability-sim`**: one histogram of observed shares, with the exact chance of each bar as a terracotta mark. Games: `dice-sum` (1 to 3 dice); `problem-of-points` (the fair split as a fraction, plus the money split when there is a `stake`: first to 3 at 2–1 is 3/4, so 48 of 64); `coin-runs` (the longest run of one face in n flips). Buttons for one run, many runs and clear.

All four:
- `onInteract` fires once, on the first drag, slider move or button press.
- Every drag has a range input or button alternative.
- Readouts are announced through `aria-live="polite"`.
- Motion is short, and the global `prefers-reduced-motion` rule turns it off.
- A widget remounts when its params or mode change, so no state outlives its params.
- Bad params fall back to a neutral example instead of crashing a card. `validate` reports them to the content tests.

**Figure mode fills the 3:2 frame.** Each figure centres its drawing in a 3:2 viewBox, so at full width it exactly fills the frame #62 uses for beats and #68 uses for tap questions. Hotspot percentages therefore land on the same spot at every size. A test checks the 3:2 viewBox and that it stays the same across renders.

`docs/game-cards.md`: my four catalogue rows now list the optional params and their limits.

## Screenshots

Headless Chrome at 1280x800 and 390x844, 2x, reduced motion. The widgets are shown in a mock card panel (`clamp(360px, 40vw, 520px)`, as in LocationCard). The figures are shown through #62's real `Visual` component, in its 3:2 frame.

| Widget, mode | Laptop | Phone |
|---|---|---|
| complete-square, interactive (dragged; completed on phone) | ![laptop-complete-square-interactive](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/laptop-complete-square-interactive.png?raw=true) | ![phone-complete-square-interactive](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/phone-complete-square-interactive.png?raw=true) |
| complete-square, figure (complete; moved stage on phone) | ![laptop-frame-complete-square](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/laptop-frame-complete-square.png?raw=true) | ![phone-frame-complete-square](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/phone-frame-complete-square.png?raw=true) |
| log-scale, interactive (slide dragged; cursor by keyboard on phone) | ![laptop-log-scale-interactive](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/laptop-log-scale-interactive.png?raw=true) | ![phone-log-scale-interactive](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/phone-log-scale-interactive.png?raw=true) |
| log-scale, figure (1–10; 1–100 on phone) | ![laptop-frame-log-scale](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/laptop-frame-log-scale.png?raw=true) | ![phone-frame-log-scale](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/phone-frame-log-scale.png?raw=true) |
| coordinate-plot, interactive (parabola with area; cubic, negative area on phone) | ![laptop-coordinate-plot-interactive](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/laptop-coordinate-plot-interactive.png?raw=true) | ![phone-coordinate-plot-interactive](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/phone-coordinate-plot-interactive.png?raw=true) |
| coordinate-plot, figure | ![laptop-frame-coordinate-plot](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/laptop-frame-coordinate-plot.png?raw=true) | ![phone-frame-coordinate-plot](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/phone-frame-coordinate-plot.png?raw=true) |
| probability-sim, interactive (dice; problem of points on phone) | ![laptop-probability-sim-interactive-dice](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/laptop-probability-sim-interactive-dice.png?raw=true) | ![phone-probability-sim-interactive-points](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/phone-probability-sim-interactive-points.png?raw=true) |
| probability-sim, figure (coin runs; problem of points on phone) | ![laptop-frame-probability-sim](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/laptop-frame-probability-sim.png?raw=true) | ![phone-frame-probability-sim](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/phone-frame-probability-sim.png?raw=true) |

Also: ![phone-probability-sim-interactive-coin-runs](https://github.com/francisbrero/world-maths/blob/38b3e5069bf4bdefa423f8777681993c218bd712/docs/dev/completed/issue-65/evidence/phone-probability-sim-interactive-coin-runs.png?raw=true)

## Decisions I made (change any)

1. **`coin-runs` shows the longest run of one face in n flips** (default 20), against the exact distribution. The catalogue only gives the name. In 20 flips the most likely longest run is 4, at about 31%.
2. **`log-scale` needs `range` to start at 1**, because every length on a log ruler starts at 1 (log 1 = 0). The fixed ruler runs to max², so every product fits on it without the slide-rule wrap-around.
3. **`complete-square` uses the two-halves figure, drawn to scale.** `validate` rejects params where the x² square or the rectangles would be too small to see (x < b/10 or b/2 < x/20).
4. **Optional params added** (the contract allows them): `stage`; `a` and `b`; `coefficients` and `area`; `dice`, `target`, `score`, `stake` and `flips`. They are documented in docs/game-cards.md.
5. **Numbers are exact or say ≈.** Readouts round to 2 decimals and print "≈" when that rounds. Completing-square steps keep up to 4 decimals for the corner and the square. `log-scale` takes a and b only on its two-figure grid. `coordinate-plot` coefficients must sit on their slider's step.
6. **Engine defaults are neutral.** `complete-square` falls back to x² + 6x = 16, not the Baghdad example, so the engine names no content. Players are "A" and "B".
7. **No committed gallery route.** It would have meant editing shared files. Screenshots came from a local page that was not committed.

## Evidence

- **Maths, unit tests:**
  - `complete-square`: 10 and 39 give 25, 64, 8, 3; irrational roots marked ≈; quarter halves kept to 4 decimals.
  - Log ruler: every pair on 1–10 satisfies log a + log b = log ab; products have no float dust; the cursor and slide sit at 22 + 218·log10(6) and 218·log10(2).
  - Integrals: 1/3, 8/3, trapezium 4, odd cubic 0, −5/4, and a Riemann-sum check.
  - Dice counts: 1..6..1 for two dice; 216 ways for three, with 25 and 27 for totals 9 and 10.
  - Problem of points: Pascal's 48, 56 and 44 of 64, matching a recursion for every case up to 6 rounds needed.
  - Longest run: matches brute-force enumeration up to 12 flips.
- **Interaction, component tests:** drag snap and drag back, buttons, keyboard, sliders, `onInteract` called once, aria-live text, remount on new params, 3:2 figure viewBox.
- **The tests fail on breakage.** Each of these was run against a broken version and failed:
  - cursor at log(a + b) instead of log(ab);
  - `k <= needB` in the points sum;
  - corner = 2 × half;
  - integral divided by i + 2;
  - compositions limited to k − 1;
  - `onInteract` guard removed.
- **`npm run verify`:** pass, 665 tests, after rebasing on origin/main at d215274 (#61, #62, #68 and #66 merged). The registry in `index.ts` keeps #66's three lines and adds these four.
- No CI in this repo. The local pre-PR gate is the gate.

Size: L. About 2738 production lines and 775 test lines, all in four new folders, plus 4 lines in `index.ts` and 4 table rows in docs/game-cards.md.

## Review

One round with `hg:code-reviewer` (Codex), MATERIAL_FINDINGS true. All fixed except one:

- **Fixed:** the completing-square steps rounded 0.5625 to 0.56 and printed it as exact. They now keep 4 decimals, or say ≈.
- **Fixed:** `log-scale` printed "=" for a rounded product. It now says ≈.
- **Fixed:** a or b off the two-figure grid was snapped silently. `validate` now rejects it.
- **Fixed:** state set at mount outlived a change of params. Each widget now remounts on new params or mode, with a test.
- **Fixed:** the float edge at x = b/10 is now allowed, and very thin rectangles are rejected.
- **Fixed:** a long stake title could run past the figure. The stake is now on its own line.
- **Fixed:** no test placed the cursor. Added one, and recorded the mutation checks above.
- **Declined:** moving the four "is registered" tests into the shared `index.test.tsx`. Five widget sessions edit that registry at the same time, so each widget keeps its own check.

## Known limits and follow-ups

- On a phone the coordinate-plot figure is a square in a 3:2 frame, so its tick labels render at about 9px.
- The real cards have no explorables or figure beats for these widgets yet. That is content work, #69 to #73.

## Rollback

Revert the merge commit. Nothing else uses these widgets yet.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
