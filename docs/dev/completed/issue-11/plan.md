# Plan — issue #11: Load every level file automatically

## Summary
Discover every `src/content/levels/*.json` with Vite's `import.meta.glob`, validate each with `validateLevel` (#1), reject duplicate level ids or orders across files, and sort by `order`. A test validates every content file by name. `docs/content.md` guides content authors.

## Scope check
- Engine stays content-free (AGENTS.md rule 2, REVIEW.md 1): the loader takes a `path → data` map and knows no file names.
- A bad content file must fail `npm test`, not only at runtime (REVIEW.md 6).
- No UI change; App.tsx untouched (Gate 1 decision). V2 rules (10 questions, hints) documented, not enforced (Gate 1 decision).

## Stories
- Story 1: a new valid file in the levels folder becomes a level, in `order`, with no code change.
- Story 2: a malformed file fails `npm test` naming the file and the field.

## Reuse scan
- `src/engine/validate.ts` `validateLevel(data, source)` → reuse as is; its errors already read `<source>: <path> <problem>`.
- `src/content/levels/index.ts` → rewrite to use the glob and the loader.
- `src/content/levels/levels.test.ts` → extend (drop the hard `toHaveLength(1)`, add a per-file validation case).

## Smallest change
Not building: a map-id registry, a UI list of levels, enforcing 10 questions or hints, runtime fetching.

## Mirror sites
- src/content/levels/index.ts:5 — `git grep -n validateLevel -- src` → Phase 1 (the only production caller)

## Stale words
- Levels are listed by hand — `git grep -n -i 'listed by hand' -- . ':!docs/dev'`
- toHaveLength(1) — `git grep -n 'toHaveLength(1)' -- src`

## Size estimate
- Phase 1: ~30 prod lines in 2 files (src/engine/loadLevels.ts new, src/content/levels/index.ts)
- Phase 2: docs/content.md (docs, not budgeted)
- Total ~30 prod lines, 2 prod files → S

## Phase 1
Files: `src/engine/loadLevels.ts` (new), `src/content/levels/index.ts`, `src/engine/loadLevels.test.ts` (new), `src/engine/__fixtures__/levels/*.json` (new), `src/content/levels/levels.test.ts`.
Steps:
1. `loadLevels(files: Record<string, unknown>): Level[]`: for each entry, `validateLevel(data, fileName(path))` where fileName is the last path segment; track id → file and order → file, throw `<file>: id "<id>" duplicates <other file>` (same for order); return sorted by `order`.
2. `index.ts`: `export const levelFiles = import.meta.glob('./*.json', { eager: true, import: 'default' })`; `export const levels = loadLevels(levelFiles)`.
3. Fixtures in `src/engine/__fixtures__/levels/`: `a-second.json` (order 2) and `b-first.json` (order 1), minimal valid levels with generic ids (`fixture-a`, `fixture-b`); no era or place names.
4. `loadLevels.test.ts`: (a) glob the fixture folder, expect both levels, sorted by order (Story 1); (b) adding a third entry to the map adds a level (Story 1); (c) a malformed entry throws with the file name and field, e.g. `/broken.json: geographies\[0\]\.lat/` (Story 2); (d) duplicate id and duplicate order throw naming both files.
5. `levels.test.ts`: `it.each(Object.keys(levelFiles))('%s is a valid level')` calling `validateLevel` on that file (Story 2 for real content); expect at least one level; find the placeholder by `id` instead of `levels[0]` length 1.
Verify: `npm run check`, `npm test`.

## Phase 2
Files: `docs/content.md` (new), `README.md` or AGENTS.md link if a docs list exists.
Steps: file format (every field of Level/Geography/Card/Question with type and rule), one full example (the placeholder shape), rules (file name free but unique, `id` and `order` unique across levels, stable question ids, 10 questions per location and a hint each for the content track — not yet enforced, lat −90..90 / lon −180..180, `map`: only `modern-world` exists today), how to check (`npm test`, reading the error). Run the stale-word greps.
Verify: `npm run verify`.

## Gates & tests
- Tests per story: Story 1 → loadLevels.test.ts (a), (b), vitest; Story 2 → loadLevels.test.ts (c), levels.test.ts per-file case. Failure cases: malformed field, duplicate id, duplicate order.
- Test budget:
  - Reused guards: src/engine/validate.test.ts (field-level errors); src/content/levels/levels.test.ts::checkAnswer cases.
  - Removed tests: the `toHaveLength(1)` assertion in levels.test.ts — replaced by "at least one level" plus per-file validation.
  - Net new tests: Story 1: 2; Story 2: 3 (malformed, duplicates, per-file content).
- Gates expected: npm run check (tsc + oxlint), npm test, npm run verify (pre-PR). No CI.
- Quality-ratchet risks: none.
- Docs to update: docs/content.md (new). storyline.md decision 2 already says "discovered automatically": no change.

## Story evidence
- Story 1: run `npm test` and show the fixture case; also copy a level file to `src/content/levels/99-tmp.json` with a new id/order, run the levels test, show 2 levels loaded, then delete it (Phase 1).
- Story 2: temporarily break the temp file's `lat`, run `npm test`, capture the failing message naming the file and field, then delete it (Phase 1).

## Live-run prerequisites
- node + npm install — ok: setup ran in the worktree (exit 0)

## Measured queries
N/A: no database.

## Risk paths
none (profile has no risk paths).

## Edge cases
- Empty folder: loader returns []; levels.test.ts asserts at least one level so a broken glob fails tests.
- Non-JSON files in the folder: the glob matches `*.json` only.
- Duplicate id / order across files: rejected, both files named.
- Permission, pagination, versions, concurrency: N/A (static bundle).

## Decisions
**product**
- Loader proven by fixture test, no UI change — decided by: user
- 10 questions / hints documented only — decided by: user
**architecture**
- none
**technical**
- Reject duplicate level ids and duplicate orders across files, naming both files — second reviewer: external (AGREE)
- Fixtures as JSON files under src/engine/__fixtures__/levels/ loaded by import.meta.glob — second reviewer: skipped (user asked for no reviews)
