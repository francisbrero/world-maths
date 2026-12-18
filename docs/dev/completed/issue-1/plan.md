# Plan — issue #1: Content format and the placeholder level

## Summary
Define the content types, a hand-written level validator, `checkAnswer`, and one placeholder level JSON loaded through a tiny content index. No rendering.
Scope check: engine (`src/engine/`) names no era, place, person or question (AGENTS.md rule 2, REVIEW.md #1); content type errors fail in `npm test`, not at runtime (REVIEW.md #6).

## Stories
Story-less (user, Gate 1). Outcomes: a content author's level file is validated with a message naming file and field; the placeholder question accepts 3 and rejects the rest.

## Reuse scan
Nothing to reuse: `src/` holds only the bootstrap `App.tsx`. No validation library in deps; none added.

## Smallest change
Not built: rendering, multi-file discovery (#11), hints/rotation logic (V2), localStorage.

## Mirror sites
none — `git grep -n -E 'answerIndex|checkAnswer' -- src` (0 hits at base)

## Stale words
none

## Size estimate
Phase 1: ~130 prod lines, 5 files (types ~30, validate ~70, checkAnswer ~5, JSON ~25, index ~5). Bucket S.

## Phase 1
Files:
- `src/engine/types.ts`: `Question {id, prompt, options: string[], answerIndex, hint?, explanation?}`, `Card {title, date, history: string[]}`, `Geography {id, name, lat, lon, card, questions: Question[]}`, `Level {id, order, title, period, map: string, geographies}`. `map` is a plain string (the engine names no map).
- `src/engine/validate.ts`: `validateLevel(data: unknown, source: string): Level`. Throws `Error("<source>: <path> <problem>")`, path like `geographies[0].questions[0].answerIndex`. Checks: objects; required strings non-empty; `order` integer; `lat` in [-90, 90], `lon` in [-180, 180]; `geographies`, `questions`, `history` non-empty; `options` ≥ 2 strings; `answerIndex` integer in range; optional `hint`/`explanation` strings when present; question ids unique within a geography, geography ids unique within a level (stable ids for V2).
- `src/engine/checkAnswer.ts`: `checkAnswer(question, optionIndex) => optionIndex === question.answerIndex`.
- `src/content/levels/01-placeholder.json`: level `placeholder`, order 1, map `modern-world`, one geography (Alexandria, 31.2001, 29.9187), lorem ipsum card, question `strawberry-rs` with options ["1","2","3","I don't know"], answerIndex 2.
- `src/content/levels/index.ts`: imports the JSON and exports `levels = [validateLevel(placeholder, '01-placeholder.json')]`.
Tests:
- `src/engine/validate.test.ts`: a valid synthetic level passes; table of malformed levels (missing field, wrong type, answerIndex out of range, lat out of range, empty questions, duplicate question id) each throws a message containing the source name and the field path.
- `src/content/levels/levels.test.ts`: placeholder level loads and validates; `checkAnswer` on its question accepts index of "3" and rejects "1", "2", "I don't know".
Verify: `gate-pass.sh run --row check`, then `--row test`.

## Gates & tests
- Tests per criterion: "loads and passes validation" → levels.test.ts; "validation rejects malformed with useful message" → validate.test.ts table; "checkAnswer 3 / not 1, 2, I don't know" → levels.test.ts; "no place or question in src/engine" → rule search below (story evidence, not a permanent test); "verify passes" → pre-PR gate.
- Test budget: Reused guards: none (src/App.test.tsx unaffected). Removed tests: none. Net new tests: 2 files, ~3 test cases (one is a table).
- Gates expected: `npm run check` (tsc -b + oxlint), `npm test`, `npm run verify` (adds vite build). JSON import relies on bundler resolution (resolveJsonModule); add it to tsconfig.app.json if tsc rejects the import.
- Quality-ratchet risks: none.
- Docs to update: N/A — storyline.md decision 2 already describes this format; no decision changes.

## Story evidence
Story-less. Evidence: the test output for both test files, and the rule search hit count, recorded in context.md during the build. No UI to show (rendering out of scope).

## Live-run prerequisites
none — no service, login or dev server needed.

## Measured queries
N/A: no database.

## Rule searches
"No file in src/engine/ names a specific place or question": `git grep -n -i -E 'strawberry|alexandria|placeholder|modern-world|lorem' -- src/engine` — 0 hits at base (directory absent); must stay 0.

## Risk paths
none (profile risk paths: none).

## Edge cases
- Non-object JSON / null: rejected with path `(root)`.
- Empty arrays: rejected for geographies, questions, options (<2), history.
- answerIndex non-integer or out of range: rejected.
- checkAnswer with an out-of-range index: returns false.
- Pagination, permissions, concurrency, versions: N/A (static bundle).

## Decisions
- product: placeholder geography at Alexandria (31.2001 N, 29.9187 E) — issue says "any location"; decided by: default
- technical: hand-written validator, no schema library — second reviewer: none (consult skipped: plan under 200 lines, CLAUDE.md speed trim)
- technical: `map` typed as string, not a literal union, so the engine names no map — second reviewer: none (same reason)
- technical: content index in `src/content/levels/index.ts` imports and validates the one file; discovery is #11 — decided by: user (Gate 1)
