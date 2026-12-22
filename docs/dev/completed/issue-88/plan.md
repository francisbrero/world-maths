# Plan: issue #88, test the game-card content rules

## Summary
Add a test in `src/content/levels/levels.test.ts` that checks the content rules of docs/game-cards.md for every place with `beats`, naming the level and place in each failure. Test only; no content or engine change.

## Steps
- A `gameCardProblems(level)` helper in the test file: one line per broken rule (2 to 4 beats, at least 2 visual kinds, an explorable, exactly 10 questions, at least 3 questions that aren't multiple choice, at least 2 of the new types), each starting with the level and place ids.
- One test per level that expects no problems.
- One test per rule that breaks a copy of a real game-card place in memory and expects exactly that rule's line, so the "fails for each rule" check stays in the suite.
- Make validateLevel's beat-count error name the place, since a real file with the wrong beat count fails on load before the test runs.
- Break a real level file once by hand to see the failure message, then `npm run verify`.

## Size
S: one test file, about 100 lines, and a 4-line change to src/engine/validate.ts.
