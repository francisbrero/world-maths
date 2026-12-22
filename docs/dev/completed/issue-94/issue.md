# Widget: unit fractions and the Rhind circle, for Thebes (#94)

## Context

From #69: no widget in the catalogue fits Thebes's breakthrough (the Rhind papyrus: unit fractions, and the circle rule equivalent to π ≈ 3.16), so Thebes reuses number-bases.

## Goal

- A new widget kind `unit-fractions` (add it to `EXPLORABLE_KINDS`, the registry and the catalogue in docs/game-cards.md): the player splits a fraction like 2/7 into distinct unit fractions (greedy and the papyrus's own 2/n table answers), seeing them as parts of a loaf or bar; optional `mode: 'rhind-circle'` shows the rule "take away 1/9 of the diameter and square the rest" against a true circle, with the area error and the implied π = 256/81.
- Interactive and figure modes, validate(), tests for the maths (decompositions sum exactly; 256/81 ≈ 3.1605).
- Switch Thebes in `src/content/levels/01-ancient.json` to the new widget (and, if it fits, one beat figure or tap question), keeping the game-card rules and facts true to eras.md.

## Acceptance criteria

- [ ] Widget built and registered; screenshots at laptop and phone widths, both modes.
- [ ] Thebes uses it; its card still passes the content rules.
- [ ] `npm run verify` passes.

## Dependencies

Blocked by: none
