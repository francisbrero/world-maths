# Plan: issue #69, game cards for Era 1 (Ancient)

## Summary
Rewrite the six places of `src/content/levels/01-ancient.json` to the game card format of docs/game-cards.md: beats with drawn visuals instead of `history`, one explorable each, 10 questions each with at least 3 not multiple choice and 2 new types. Content only.

## Per place
- Babylon: 4 beats (number-bases figure 1,1,1; formula 1,30 = 90; YBC 7289 tablet; map inset). Try it: number-bases (Babylonian, Hindu–Arabic).
- Thebes: 4 beats (opening words quote; 6/10 = 1/2 + 1/10; Problem 50 papyrus; map inset). Try it: number-bases (Egyptian, Babylonian, Hindu–Arabic).
- Alexandria: 4 beats (portrait; Elements Book I scroll; 2 × 3 × 5 + 1 = 31; "no royal road" quote). Try it: sequence-grower primes. Tap question on the primes figure.
- Syracuse: 4 beats (portrait; polygon-squeeze at 6 sides; bounds formula; map inset). Try it: polygon-squeeze 6 to 96.
- Kusumapura: 4 beats (map inset; the π rule quote; formula; unit-circle figure, R = 3438). Try it: unit-circle, steps of 3°45′.
- Jiankang: 4 beats (portrait; Sui history scroll; fraction-approx figure; map inset). Try it: fraction-approx up to 120.

## Checks
- npm run verify; every non-choice question answered right in the real card (headless Chrome); every beat, explorable and question type looked at on a laptop and a phone.
- Blind re-solve of the 60 questions, fact check against eras.md sources, hg:code-reviewer.
- `git diff --stat origin/main...HEAD -- src/engine` empty.
