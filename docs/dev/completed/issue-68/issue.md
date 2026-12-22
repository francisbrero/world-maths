# #68 Question types: order, estimate, fill and tap

## Context

Milestone "Game cards": the cards are text heavy, so each place gets its story in short beats with drawn visuals, a hands-on explorable, and new question types. The user chose: story beats + visuals, interactive explorables, new question types; pictures drawn in code in the editorial atlas style (no photos); all five eras at once.

**The contract is `docs/game-cards.md`. Read it first.** Every engine and content session builds against it, in parallel. The explorables registry scaffold is on main: `src/engine/explorables/` (`types.ts`, `index.ts` with `getExplorable`, `Placeholder`).

## Goal

- Types and validation for `OrderQuestion`, `EstimateQuestion`, `FillQuestion`, `TapQuestion` as in the contract; `ChoiceQuestion` keeps working with `type` omitted.
- `checkAnswer` for each type: order is right when the whole sequence matches; estimate when within tolerance; fill trims, ignores case, compares numbers as numbers (e.g. "22/7" vs "3.142…" stays a string compare unless both parse as numbers; "0.5" equals ".5") and accepts any `accept` alternative; tap when the chosen hotspot is `answerId`.
- Components in `src/engine/questions/`, one per type, used by the challenge step:
  - **order**: a list shown shuffled (never already in order); drag to reorder on mouse and touch, plus Move up/Move down buttons for keyboard; a Check button.
  - **estimate**: a slider with the current value and unit shown large; Check; after checking, show where the answer was on the track.
  - **fill**: a short input with the right `inputMode`; Enter submits.
  - **tap**: the figure (`getExplorable(widget)` in figure mode) with hotspot buttons laid over it at `x, y, r` (0–100 box), each with its `label`; tapping one checks it.
- They plug into the existing two-tries, hint, rotation and explanation flow, with the same feedback language as the choice tiles (shake and danger on wrong, success and explanation on right).
- Level validation: estimate answer inside [min, max] and on a step; order has at least 3 items; tap answerId is one of the hotspots; fill answer non-empty.

## Acceptance criteria

- [ ] Unit tests for every checkAnswer rule above; component tests for each type including keyboard use.
- [ ] Rotation and failed-question tracking work across mixed types.
- [ ] Screenshots of each type (right and wrong states) at laptop and phone widths.
- [ ] `npm run verify` passes.

## Out of scope

Content.

## Dependencies

Blocked by: none
