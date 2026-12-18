# Issue #11 context

## Decisions

- Merge the PR once created (user, 2026-12-18)

- Stories: add two stories to the issue before planning (user, 2026-12-18)
- "Shows a new level in the game" is met by a pure loader in src/engine fed a fixture file set in a test; src/content/levels/index.ts uses import.meta.glob; no UI change (user, 2026-12-18)
- 10 questions per location and a hint per question are documented in docs/content.md only, not enforced by the validator; base map ids listed as "modern-world" with a note that the registry comes with the map work (user, 2026-12-18)
- Requirements and size S confirmed (user, 2026-12-18)
- No reviews: skip plan review, plan approval, code review and post-PR review; move fast (user, 2026-12-18)
- Reject duplicate level ids and orders across files, naming both files (decision-consult: AGREE, external)

## Gates

- Nothing-left check: NOTHING_MERGED
- Blockers: READY (after #1, closed)
- Story pre-flight: gap (resolved) — no stories declared; user chose to add them; issue body now has Story 1 (new file loads with no code change) and Story 2 (bad file fails npm test naming file and field); spec-sections.sh: RESULT pass
- Tracker: no `Jira:` line; GitHub issues only (CLAUDE.md: no Jira)
- GATE_B_NOT_VERIFIED (no marker)
- Gate 1: asked and answered (4 questions, all recommended options)

## Plan Review

- Skipped: user asked for no reviews; plan approval skipped for the same reason

## Code Review

- Skipped: user asked for no reviews

## Post-PR Review

## In-flight Re-check

## CI Green Gate

- Required checks: none (no CI); local pre-PR gate `npm run verify` passed at bfa6ade (25 tests, build ok)

## Test Evidence

- New: src/engine/loadLevels.test.ts (sorted load from fixture folder; new file adds a level; malformed file names file and field; duplicate id and order name both files) and src/content/levels/levels.test.ts per-file validation + at-least-one-level.
- Reused guards: src/engine/validate.test.ts; levels.test.ts checkAnswer cases.
- Removed: `toHaveLength(1)` in levels.test.ts (replaced by the at-least-one and per-file cases).

## Story Evidence

- Story 1: copied the placeholder to src/content/levels/99-tmp.json (id tmp-level, order 99), no code change; vitest verbose: "loaded levels: 1 placeholder, 99 tmp-level", "./99-tmp.json is a valid level", 9 passed. File removed after.
- Story 2: set lat 200 in that file; `vitest run src/content/levels/levels.test.ts` exit 1 with "Error: 99-tmp.json: geographies[0].lat must be a number from -90 to 90". File removed after.
- Not shown on screen: App.tsx doesn't render levels yet (#2, #3), per Gate 1 decision.

## Docs Impact

- docs/content.md: new author guide.
- storyline.md decision 2 already says "discovered automatically": N/A.

## Size

- Measured: 32 prod lines (loadLevels.ts 27, index.ts 10), 2 prod files → S (source: numstat); tests, fixtures and docs/content.md not budgeted
- Estimate: S (a loader in src/engine, a few lines in src/content/levels/index.ts, tests, docs/content.md; well under 150 prod lines and 5 prod files)

## Worktrees

- /Users/francis/world-maths/.claude/worktrees/issue-11-load-levels · feat/issue-11-load-levels · (own, created)

## Implementation Summary

### What changed and why

- src/engine/loadLevels.ts: validates every discovered file, rejects duplicate id/order naming both files, sorts by order.
- src/content/levels/index.ts: import.meta.glob('./*.json') into loadLevels; exports levelFiles for the per-file test.
- Fixtures: src/engine/__fixtures__/levels/{a-second,b-first}.json.
- docs/content.md.

### Review findings accepted as-is

### Unresolved / deferred findings

