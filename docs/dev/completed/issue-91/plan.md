# Plan: issue #91, widget accuracy (Madhava readout, unit-circle wording, diagonal 0 and 9)

## Summary
Three small engine fixes, each with tests, plus the docs and card text that describe them.

## Steps
- series-sum: each series gets its own readout precision; `madhava-pi` shows 12 decimals, so the 11th place is visible and 21 terms read 3.14159265359… as MacTutor says. Fix the test and docs/game-cards.md, which said 22 terms.
- unit-circle: the drawing's description says the half-chord R sin θ is half of the chord under 2θ, not "the half-chord under" θ. Fix the comment in maths.ts and the Kusumapura beat alt, which used the same wording.
- diagonal-argument: with digits, the new row cycles through 1 to 8 only; typing 0 or 9 leaves the place as it is and says why (0.1999… = 0.2). The help line says so too. Binary stays as it is.
- Tests for each; check the six cards in the browser at laptop and phone widths; `npm run verify`.

## Size
S: three widgets, about 100 lines with tests.
