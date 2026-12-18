# Plan: issue #13, Era 1 (Ancient) content

## Summary
Add `src/content/levels/02-ancient.json`: Era 1 from docs/content/eras.md, six locations (Babylon, Thebes, Alexandria, Syracuse, Kusumapura, Jiankang). Each location gets a card (title, date, 2–3 paragraphs) and 10 multiple-choice questions tied to its breakthrough, each with a hint and an explanation. Answerable in under 2 minutes without a calculator. Part of #13; Eras 2–5 follow in their own PRs.

## Scope check
- Engine and content stay apart: no file under src/engine/ changes (AGENTS.md rule 2; REVIEW.md failure 1).
- Facts and answers match eras.md and its MacTutor sources; every caveat ("Note:") is kept in the card (REVIEW.md failures 3, 4).
- The file passes validateLevel and loadLevels in npm test (REVIEW.md failure 6).

## Stories
- Story 1: the Ancient level loads through the game's loader with six real cards and 60 questions, each with a hint and an explanation.

## Reuse scan
- src/engine/validate.ts, loadLevels.ts: reuse as they are; npm test already validates every level file (levels.test.ts).
- src/content/levels/levels.test.ts: extend with one content-track check (the rules docs/content.md says the checker doesn't enforce).
- 01-placeholder.json: untouched (decision).

## Smallest change
Not built: base maps (map stays `modern-world`, decision), card rotation (#10), Eras 2–5, any checker change in src/engine/validate.ts.

## Mirror sites
none — `git grep -n "02-ancient" -- . ':!docs/dev'` finds only the docs/content.md example error.

## Stale words
none — nothing is renamed or removed. `git grep -n "only base map" -- docs` stays true (modern-world is still the only map).

## Size estimate
- Phase 1: 1 file, about 600 lines of JSON content (no code).
- Phase 2: test file only, about 25 lines (not budgeted).
Total: L by line count (confirmed at Gate 1).

## Phase 1
Write `src/content/levels/02-ancient.json`:
- `id: "ancient"`, `order: 2`, `title: "Ancient"`, `period: "c. 3000 BCE to 500 CE"`, `map: "modern-world"`.
- Geography ids: babylon, thebes, alexandria, syracuse, kusumapura, jiankang; name, lat, lon from eras.md.
- Card: title naming the breakthrough, date from eras.md, 2–3 paragraphs, keeping each Note caveat.
- 10 questions per location, ids stable kebab-case slugs, 4 options each, distinct options, a hint and an explanation that works the answer out.
- Arithmetic kept small (no calculator): e.g. base-60 place value, 22/7, 355/113 decimals given.
- Verify: `npm test` through gate-pass.sh (row test).

## Phase 2
Extend `src/content/levels/levels.test.ts` with one describe block over every level except `placeholder`:
each geography has exactly 10 questions, 2 or 3 card paragraphs; every question has a hint and an explanation and distinct options; no two questions in a location share a prompt.
Verify: `npm run verify` (pre-PR gate row).

## Phase 3
Content verification (the checks tests can't do), before P4:
- Roster: a script compares the loaded Ancient level's geography names and lat/lon with `docs/content/eras.md` `## Era 1: Ancient` (six locations, coordinates exact). Any missing or extra location fails.
- Answers: an independent subagent re-solves all 60 questions from prompt and options alone (answerIndex hidden) and confirms exactly one option is correct for every question (not only the keyed one), and reports any disagreement with the keyed answer or its explanation; each disagreement is fixed or explained.
- Facts and relevance: an independent subagent checks every card claim, date and attribution, and every question, against the MacTutor sources eras.md cites, and flags questions not tied to the location's breakthrough or needing a calculator or more than 2 minutes. Each flag is fixed, or the doubt is written in the PR.
- Engine: `git diff --stat origin/main...HEAD -- src/engine` prints nothing.
- Record each result under context.md `## Story Evidence`; the per-question workings go in the PR body.

## Gates & tests
- Tests per story: Story 1 → levels.test.ts "is a valid level" (existing, per file) + the new content-track block (failure case: a level with 9 questions or a missing hint fails, naming the level and location). The criteria tests can't catch (six-location roster, facts, answer correctness, relevance and difficulty, empty engine diff) are checked in Phase 3.
- Test budget:
  - Reused guards: src/content/levels/levels.test.ts::"%s is a valid level"; src/engine/loadLevels.test.ts (duplicate order/id).
  - Removed tests: none
  - Net new tests: Story 1: 1 (a per-level it.each block).
- Gates expected: npm run check (tsc + oxlint), npm test, npm run verify (build). No CI (profile: none).
- Quality-ratchet risks: none (JSON content).
- Docs to update: N/A for docs/content.md (format unchanged). The PR body notes the modern-world deviation from eras.md.

## Story evidence
Story 1: run the recipe (`npm run dev`), load the level through Vite and the game's loader (a temporary, uncommitted App.tsx tweak opening the Ancient level's first card, screenshot if a browser tool is available; otherwise fetch the served module and run loadLevels on it), and list per location: card title, paragraph count, question count. Phase 2.

## Live-run prerequisites
- dev server — ok: `npm run dev` recipe, no logins needed.

## Measured queries
N/A: no queries.

## Edge cases
Error: a malformed file fails npm test with file and field (existing). Empty/permission/pagination/versions/concurrency: N/A, static content.

## Risk paths
none (profile: none).

## Decisions
- product: Era 1 only, modern-world map, keep placeholder with Ancient at order 2, Story 1 added. decided by: user.
- technical: put the content-track check in src/content/levels/levels.test.ts, not in validate.ts (no engine change, the issue forbids one). second reviewer: in-model (claude-opus-5-5, a one-file test placement the issue's "no engine changes" settles).
