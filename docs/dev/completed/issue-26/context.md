# Issue #26 context

## Decisions

- Branch feat/issue-26-remove-placeholders from origin/main at 7de5bf6. decided by: coordinator
- The Ancient level is `01-ancient.json`, order 1; era N of eras.md is order N (02 to 05 for the content sessions). decided by: coordinator
- The placeholder levels become App test fixtures in `src/engine/__fixtures__/game/` (ids `game-first`, `game-second`), moved with git so the history follows. The 10-question strawberry pool still drives the rotation tests. decided by: default
- `App.test.tsx` swaps the content module with `vi.mock('./content/levels')` instead of giving `App` a `levels` prop, so `App.tsx` is untouched (other sessions edit it). A test can set `content.levels` before rendering. decided by: default
- The old-save test renders the real content (`vi.importActual`), because the case it guards is real: the placeholder level had an `alexandria` location and so does Ancient. Level ids keep them apart. decided by: default
- `levels.test.ts` asserts the game opens on `ancient`, order 1. No check that orders are consecutive: the four content files can merge in any order. decided by: default
- No engine change was needed: unknown level ids fall back to the first level and `done`/`failed` are read by level id. decided by: default

## Gates

- Plan review: skipped (CLAUDE.md, under ~200 lines)
- Gate 1 / Gate 3: not asked (background run; decisions listed for the PR)
- Tracker: GitHub only
- CI: none; `npm run verify` is the gate

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
Reviewed head: f416b88
MATERIAL_FINDINGS: false
- [major] [test] checkAnswer.test.ts "reads the fixture question" asserted only the fixture's prompt → removed
- [major] [test] no record of the new App tests failing on a break → recorded below
- [major] [test] the old-save test uses real content → kept on purpose (see Decisions). Its `/ \(done\)$/` query covers map pins too: a done pin is labelled "<name> (done)".

## Test Evidence

Each new App test was seen failing on a deliberate break (reverted after):
- `currentLevelIndex` keeps an unknown saved level (index -1) → "opens on the first real level when the save names levels and locations that no longer exist" failed (and the single-level test)
- Next level shown with no next level → "with a single level: completing it finishes the game…" failed
- npm run verify: check, 92 tests, build pass

## Story Evidence

npm run dev (port 5226), playwright-core driving local Chrome headless:
- Fresh storage: the page opens on Ancient, one timeline stop, six pins (evidence/1-opens-on-ancient.png)
- Storage holding a placeholder save (`levelId: placeholder-2`, done and failed under placeholder ids): opens on Ancient, nothing done, no console errors; Alexandria opens on its first question (evidence/2-old-placeholder-save.png)
- Ancient complete: "Level complete! You finished Ancient. You finished every level.", no Next level button, the one timeline stop marked done (evidence/3-single-level-complete.png)

## Docs Impact

- docs/content.md: file names and orders, the example is a shortened Ancient level, the content-track rules apply to every level
- storyline.md: decision 9 updated

## Size

S: no production code change; 1 content rename (order 3 → 1), 2 files moved to fixtures, about 60 test lines, docs.
