# Plan for #65: complete-square, log-scale, coordinate-plot, probability-sim

Size: L (four widgets; measured 2738 production lines including CSS, 775 test lines, under src/engine/explorables/). Plan review skipped: background session, short plan (CLAUDE.md).

- One folder per widget under `src/engine/explorables/<kind>/`: the component (`ExplorableProps`), its CSS, `validate.ts`
  (the catalogue params plus optional extras, and a `read…Params` that falls back to a neutral example so a bad file never
  crashes a card), `math.ts` for every number the widget shows, and tests for the maths and the interaction.
- `complete-square`: x² square, two (b/2)·x rectangles; drag the second under the square (or "Move the rectangle for me"),
  then drag the (b/2)² corner in (or "Fill the corner for me"); the steps down to x appear. Figure: a `stage` param.
- `log-scale`: a sliding ruler 1..max over a fixed ruler 1..max²; drag the slide or the cursor, or use two range inputs;
  brackets show length(a) + length(b) = length(ab).
- `coordinate-plot`: a −5..5 grid, one range input per coefficient; `showArea` shades the signed area from `area[0]` to a
  movable end (a disc and πr² for the circle), computed from the antiderivative.
- `probability-sim`: one histogram with exact-chance marks; dice-sum (1–3 dice), problem-of-points (fair split as a
  fraction, optional stake), coin-runs (longest run of one face); one, many and clear buttons.
- Register each in `src/engine/explorables/index.ts` (one line each); document the optional params in my four rows of
  `docs/game-cards.md`.
- Screenshots from a local, uncommitted gallery page (the card's Try it step is #61, built in parallel).

## Decisions

- `log-scale` range must start at 1 (the index: log 1 = 0). decided by: default (a ruler from 2 cannot multiply by adding lengths)
- `coin-runs` is the longest run of one face in n flips, with its exact distribution. decided by: default (catalogue name)
- `complete-square` uses al-Khwarizmi's two-halves figure, drawn to scale; validate rejects a root under b/10. decided by: default
- Extra optional params documented in docs/game-cards.md. decided by: default (the contract allows optional params)
- No committed gallery route. decided by: default (would touch shared files; screenshots from a local page)
