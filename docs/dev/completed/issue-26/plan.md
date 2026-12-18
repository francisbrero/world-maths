# Plan: issue #26, remove the placeholder levels

Short plan (CLAUDE.md: under ~200 lines, plan review skipped).

- Rename `03-ancient.json` to `01-ancient.json` with `order: 1`; era N of eras.md is order N.
- Move the two placeholder levels to `src/engine/__fixtures__/game/` (ids `game-first`, `game-second`) and
  have `App.test.tsx` play them through `vi.mock('./content/levels')`, so no App.tsx change.
- The strawberry `checkAnswer` test moves to `src/engine/checkAnswer.test.ts` on the fixture.
- `levels.test.ts`: drop the placeholder tests and the placeholder exception; the game opens on `ancient`, order 1.
- New App tests: a single level (timeline has one stop, banner says every level is finished, no Next level);
  a save naming the removed placeholder levels opens the real first level with nothing done.
- Docs: docs/content.md (file names and orders, example, rules now checked for every level);
  storyline.md decision 9.
- Gate: `npm run verify`. Browser check with screenshots.
