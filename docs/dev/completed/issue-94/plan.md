# Plan: issue #94, the unit-fractions widget for Thebes

- New widget `src/engine/explorables/unit-fractions/`: `maths.ts` (exact BigInt fractions, greedy split, the Rhind 2/n table for odd n 3 to 101, the circle rule), `validate.ts`, `UnitFractions.tsx` + CSS, tests.
- split mode: a loaf cut in den slices with the share shaded, the share magnified below and filled by the pieces; the player types or nudges 1/n and adds it (distinct, never more than what is left), or adds the biggest piece that fits, or shows the 2/n table's split; undo and start again.
- rhind-circle mode: circle and the square on 8/9 of the diameter, areas, error and the implied π = 4(k − 1)²/k²; steppers for the diameter and k.
- Register: `EXPLORABLE_KINDS` (appended), registry line, gallery samples, docs/game-cards.md catalogue row and notes.
- Thebes: Try it becomes unit-fractions (2/7, 2/13, 6/10); beat 2's formula becomes a unit-fractions figure of 6/10 = 1/2 + 1/10.
- Checks: npm run verify; gallery and the real card at 1280x800 and 390x844.
