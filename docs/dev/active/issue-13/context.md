# Issue #13 context

## Decisions

- This run writes Era 1 (Ancient) only; PR says "Part of #13" and #13 stays open for Eras 2–5 (user, 2026-12-18)
- 02-ancient.json uses base map `modern-world` until #6 adds `ancient-world`; PR notes the deviation from eras.md (user, 2026-12-18; consult agreed)
- Keep 01-placeholder.json and its tests; Ancient is `02-ancient.json`, order 2; later eras take orders 3–6 (user, 2026-12-18; consult agreed)
- Story 1 added to the issue body (user chose "add stories now", 2026-12-18)
- Kept mirror site: docs/content.md:105 — the example error names 02-ancient.json, which now matches the real file; nothing to change.
- Kept stale word: docs/content.md:96 — "only base map today is modern-world" is still true; this PR adds no map.
- Kept stale word: docs/dev/active/issue-13/context.md (2 lines: Docs Impact and these Kept lines) — state-folder records quoting docs/content.md:96.
- Kept stale word: docs/dev/active/issue-13/plan.md:26 — the plan's own grep line.
- Plan approved, frozen at de6b19ae33f7 (user, 2026-12-18)
- Requirements and size L confirmed (user, 2026-12-18)

## Gates

- Blockers: READY francisbrero/world-maths#13 after #11, #12
- Nothing-left check: NOTHING_MERGED
- Base: main
- Gate B: GATE_B_NOT_VERIFIED (no marker)
- Story pre-flight: gap (resolved) — no stories; Story 1 added to the issue body at the user's choice, re-check RESULT pass
- Gate 1: asked and answered (scope, base map, placeholder, stories, size)
- Build: done 2026-12-18T21:31:47.009Z 25d230f3b61dbb5d182422baa4980bb6cb02a7dd
- Simplify: by hand on src/content/levels/02-ancient.json, src/content/levels/levels.test.ts: nothing to change (one data file, one 16-line test block, no duplication with validate.ts, which checks types only); stale words 0/4 (all kept, see ## Decisions)
  mirror: 1 hits: git grep -n "02-ancient" -- . ':!docs/dev'
  stale: 4 hits: git grep -n "only base map" -- docs
  PLAN_GREPS 2 greps; mirror 1 hits; stale 4 hits
  check: npm run check → exit 0, gate-pass: passed in 0s, recorded for tree 95714c9a0bf4a88dc53befb8b4cfcbf37a726df5 at 182a9164e41b582d91d5bc477491a9133c553cff: npm run check
  test: npm test → exit 0, Tests  43 passed (43), gate-pass: passed in 2s, recorded for tree 95714c9a0bf4a88dc53befb8b4cfcbf37a726df5 at 182a9164e41b582d91d5bc477491a9133c553cff: npm test

## Plan Review

### Round 1 (reviewed plan e0ded99dd11e; reviewer: external (codex hg); MATERIAL_FINDINGS: true)
1. [high] no check of the six-location roster → fix: Phase 3 roster script vs eras.md.
2. [high] no source check of facts → fix: Phase 3 independent fact check against MacTutor.
3. [high] no independent check of the 60 answers → fix: Phase 3 blind re-solve; workings in PR body.
4. [high] no relevance/difficulty check → fix: folded into Phase 3 fact check.
5. [high] no-engine-change criterion unchecked → fix: Phase 3 `git diff --stat origin/main...HEAD -- src/engine` empty.

### Round 2 (reviewed plan dc7bca1839f9; reviewer: external (codex hg); MATERIAL_FINDINGS: true)
Round 1 fixes confirmed present.
1. [high] duplicate prompts under different ids pass → fix: Phase 2 test rejects duplicate prompts within a location.
2. [high] blind re-solve could miss a second correct option → fix: Phase 3 requires exactly one correct option per question.
Both applied after the round (plan now de6b19ae33f7). No round 3: the two fixes are one line each and close the findings as stated; stopping under the L cap of 3.

## Code Review

## Post-PR Review

## In-flight Re-check

## CI Green Gate

## Test Evidence

- Story 1 — src/content/levels/levels.test.ts::"./02-ancient.json is a valid level" (existing) and "ancient level content > <location> follows the content-track rules" ×6 (new: 2–3 paragraphs, 10 questions, unique prompts, hint, explanation, distinct options) — `npx vitest run src/content/levels --reporter=verbose` — 14 passed, all 0–1 ms. gate-pass: passed in 2s, recorded for tree 649c6fab16dcf3e2ffd9c33fc4c5835ddd0287b9 at 71c6243509bddbf1e822cab2315a9b376db676bf: npx vitest run src/content/levels --reporter=verbose

## Story Evidence

- Story 1 — Vite `createServer` + `ssrLoadModule('/src/content/levels/index.ts')` (the module App.tsx imports), then `npm run dev` and `curl http://localhost:5173/src/content/levels/index.ts` — caller: the app's level module served by the dev server — observed: levels order=1 placeholder, order=2 ancient (map modern-world, 6 geographies); each of Babylon, Thebes, Alexandria, Syracuse, Kusumapura (Pataliputra), Jiankang (Nanjing) has its card title and date, paragraphs=3, questions=10, hints=10, explanations=10; the served index.ts imports ./02-ancient.json. Gap: App.tsx shows levels[0] and doesn't open cards yet (#4, #5, #7), so the Ancient cards can't be clicked in the UI today.
- Answers — blind re-solve by an independent agent (Sonnet, answer keys hidden): 60/60 picks match the keyed answers, and none had a second correct option. Minor notes, kept: Thebes/problems (MacTutor and eras.md say 87; some sources count 84 numbered problems), Thebes/older-text (1650 BCE is MacTutor's and eras.md's date; some modern sources say c. 1550 BCE), Syracuse/gap (fraction subtraction, about 1–2 minutes).
- Facts — independent agent vs the 9 cited MacTutor pages: 0 wrong facts; 22 imprecise or uncited. Fixed in a1 commit "tighten Ancient wording": Plimpton 322's smallest triple is 45, 60, 75 (not 3, 4, 5 itself); 2/3 "allowed" rather than "special sign"; Euclid "proves its results"; Goldbach "above 2"; Kusumapura "thought to be at or near Pataliputra, site uncertain"; rule gives "approximately" the circumference; letters (consonants + vowels) not syllables; sine table of half-chords; Zu Geng "also a fine mathematician"; 22/7 "approximate" vs 355/113 "precise"; bounds hint "differ only in the 7th decimal". Kept as true but not on the cited page (listed in the PR): YBC 7289 round shape, wedge signs, seked and granaries (Rhind problems 56–60), "most" in the British Museum (fragments in Brooklyn), Alexander founding Alexandria, Book I angle sum, Archimedes starting from hexagons, 22/7 still in use, Zu's record for about 900 years (until al-Kashi, 1424).
- Engine — `git diff --stat origin/main...HEAD -- src/engine` printed nothing.
- Roster — eras.md Era 1 vs level: 6/6 names in order, lat/lon exact (Babylon 32.54,44.42; Thebes 25.7,32.64; Alexandria 31.2,29.92; Syracuse 37.08,15.29; Kusumapura 25.59,85.14; Jiankang 32.06,118.8).

## Docs Impact

- docs/content.md — N/A: format unchanged; its "only base map today is modern-world" stays true.
- docs/content/eras.md — N/A: the level follows it; the map deviation (modern-world for now) is a recorded decision and goes in the PR body.
- storyline.md — N/A: no decision changes (decision 9 already says placeholders stay until the content track lands).

## Size

Estimate: L by line count (one JSON file, about 550–650 lines, all content data; no code).
Measured (pr-size.sh main, source: numstat): prod 591 lines / 1 file (src/content/levels/02-ancient.json) → L, as estimated. Tests: 16 lines (levels.test.ts). State folder not budgeted.

## Worktrees

- /Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-13-content-questions · feat/issue-13-content-questions · PR #? (own, created)

## Implementation Summary

### What changed and why

- src/content/levels/02-ancient.json — new Era 1 Ancient level (order 2, modern-world map): 6 locations from eras.md, each with a 3-paragraph card and 10 questions with hint and explanation; non-numeric options shuffled so answers don't cluster.
- src/content/levels/levels.test.ts — new content-track block for every non-placeholder level.
- src/content/levels/02-ancient.json — wording tightened after the MacTutor fact check (no answer changed).

### Review findings accepted as-is

### Unresolved / deferred findings
