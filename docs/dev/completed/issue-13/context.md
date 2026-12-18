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

- PR: https://github.com/francisbrero/world-maths/pull/21
- Tracker: no Jira line on the issue; GitHub only (repo CLAUDE.md: no Jira).
- Blockers: READY francisbrero/world-maths#13 after #11, #12
- Nothing-left check: NOTHING_MERGED
- Base: main
- Gate B: GATE_B_NOT_VERIFIED (no marker)
- Story pre-flight: gap (resolved) — no stories; Story 1 added to the issue body at the user's choice, re-check RESULT pass
- Gate 1: asked and answered (scope, base map, placeholder, stories, size)
- Gate 3: open the PR (user, 2026-12-18)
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

### Round 1
Round: 1/3 (the first spawn was void: REVIEWER none, target-mismatch on the brief's Head line, fixed in 202e3c7)
Reviewer: external (codex hg)
Reviewed head: 202e3c73ab135b31b55245dcba16536c05deb616
1. [high] babylon/no-zero: "A sign for 59" also defensible → fixed in 8a8222bb7b3cc396a69a72f57b2b26369fd7edcd (distractor now "A way to show place value").
2. [high] jiankang/source explanation reversed the chronology → fixed in 8a8222bb7b3cc396a69a72f57b2b26369fd7edcd (Sui history written in the 7th century; book lost later).
3. [high] claims not on the cited MacTutor pages back questions → fixed in 8a8222bb7b3cc396a69a72f57b2b26369fd7edcd: seked → Rhind problems 1–6 (loaves among 10 men, on the cited page); 900-year record → Zu's calendar; base-60 time (clock) → "1 and 60 look the same"; Book I angle sum → "which book proves infinitely many primes"; hexagon doublings → Archimedes' age (287–212 BCE, cited page). Card wording dropped: Alexander founding Alexandria, hexagons, "22/7 still used", round tablet, reed stylus, "most of" the papyrus. Claims checked on MacTutor pages by a fetch agent this round.
4. [major] no failing run for the new test → fix: deliberate break (9 Babylon questions, Thebes hint removed, Syracuse duplicate prompt) failed 3 tests as intended ("expected 9 to be 10", "scribe: expected undefined to be truthy"); restored, 14 passed. Recorded in ## Test Evidence.

### Round 2
Round: 2/3
Reviewer: external (codex hg)
Reviewed head: b7f4872b24d0281daf152631bb663b39b2efa84f
Round 1 fixes confirmed by the reviewer.
1. [high] babylon/base explanation and hint still tie the clock to base 60 (not on the cited page) → fixed in d0640989f5159a8cf669636434589cf5d766537e; `git grep -n -i -E "clock|minute|seconds|hexagon|seked|900 years|Alexander the" -- src/content/levels/02-ancient.json` → src/content/levels/02-ancient.json:327:          "hint": "Many more than a hexagon's 6: close to a hundred.",.
### Round 3
Round: 3/3
Reviewer: external (codex hg)
Reviewed head: 1a76587fc8868eba886759a2f0b546f8037bb240
MATERIAL_FINDINGS: false; round 2 fix confirmed; no findings.
Converged at: 1a76587fc8868eba886759a2f0b546f8037bb240
Marker: <!-- harness-review: head=1a76587fc8868eba886759a2f0b546f8037bb240 reviewer=external codex=hg -->

## Post-PR Review

skipped — the PR head e005468a45159c9b81240e9050cc28a28c378227 has the same code and content as the last reviewed commit 1a76587fc8868eba886759a2f0b546f8037bb240: `git diff --stat 1a76587fc8868eba886759a2f0b546f8037bb240 HEAD -- . ':!docs/dev'` is empty, and the only commits since are state-folder records. The convergence round was external (codex hg). The marker from /hg:create-pr stays.

## In-flight Re-check

## CI Green Gate

No CI is configured. The profile's Required CI checks row is `none`, so `required-checks.sh 21` prints "MISSING none / REQUIRED: pending none" (exit 1): it reads the `none` row as a check name. Per the repo's CLAUDE.md ("No CI yet … Report the PR as done once it is open and verify passed"), the gate is the local `npm run verify`, which passed at 867d383 (see ## Verification). The PR is MERGEABLE / CLEAN.

## Verification

Verify subagent (Sonnet), HEAD 867d383f0d6e7f781bb1bf60be3febc0172ec858, edited nothing (HEAD unchanged, status clean):
- CHECK: pass — gate-pass: passed in 0s, recorded for tree bb523cb54530797adba266dbdf4a7389419ee027 at 867d383f0d6e7f781bb1bf60be3febc0172ec858: npm run check
- TEST: pass — Tests 43 passed (43); gate-pass: passed in 1s, recorded for tree bb523cb54530797adba266dbdf4a7389419ee027 at 867d383f0d6e7f781bb1bf60be3febc0172ec858: npm test
- PRE_PR: pass — gate-pass: passed in 1s, recorded for tree bb523cb54530797adba266dbdf4a7389419ee027 at 867d383f0d6e7f781bb1bf60be3febc0172ec858: npm run verify

## Test Evidence

- Story 1 — src/content/levels/levels.test.ts::"./02-ancient.json is a valid level" (existing) and "ancient level content > <location> follows the content-track rules" ×6 (new: 2–3 paragraphs, 10 questions, unique prompts, hint, explanation, distinct options) — `npx vitest run src/content/levels --reporter=verbose` — 14 passed, all 0–1 ms. gate-pass: passed in 2s, recorded for tree 649c6fab16dcf3e2ffd9c33fc4c5835ddd0287b9 at 71c6243509bddbf1e822cab2315a9b376db676bf: npx vitest run src/content/levels --reporter=verbose
- Failure injection (code review round 1): broke 02-ancient.json (Babylon 9 questions, Thebes scribe hint removed, Syracuse duplicate prompt) → `npx vitest run src/content/levels` exit 1, "Tests 3 failed | 11 passed (14)" (thebes: "scribe: expected undefined to be truthy"; syracuse: "expected 9 to be 10"); restored → 14 passed.

## Story Evidence

- Story 1 — Vite `createServer` + `ssrLoadModule('/src/content/levels/index.ts')` (the module App.tsx imports), then `npm run dev` and `curl http://localhost:5173/src/content/levels/index.ts` — caller: the app's level module served by the dev server — observed: levels order=1 placeholder, order=2 ancient (map modern-world, 6 geographies); each of Babylon, Thebes, Alexandria, Syracuse, Kusumapura (Pataliputra), Jiankang (Nanjing) has its card title and date, paragraphs=3, questions=10, hints=10, explanations=10; the served index.ts imports ./02-ancient.json. Gap: App.tsx shows levels[0] and doesn't open cards yet (#4, #5, #7), so the Ancient cards can't be clicked in the UI today.
- Answers — blind re-solve by an independent agent (Sonnet, answer keys hidden): 60/60 picks match the keyed answers, and none had a second correct option. Minor notes, kept: Thebes/problems (MacTutor and eras.md say 87; some sources count 84 numbered problems), Thebes/older-text (1650 BCE is MacTutor's and eras.md's date; some modern sources say c. 1550 BCE), Syracuse/gap (fraction subtraction, about 1–2 minutes).
- Facts — independent agent vs the 9 cited MacTutor pages: 0 wrong facts; 22 imprecise or uncited. Fixed in a1 commit "tighten Ancient wording": Plimpton 322's smallest triple is 45, 60, 75 (not 3, 4, 5 itself); 2/3 "allowed" rather than "special sign"; Euclid "proves its results"; Goldbach "above 2"; Kusumapura "thought to be at or near Pataliputra, site uncertain"; rule gives "approximately" the circumference; letters (consonants + vowels) not syllables; sine table of half-chords; Zu Geng "also a fine mathematician"; 22/7 "approximate" vs 355/113 "precise"; bounds hint "differ only in the 7th decimal". After code review round 1, questions resting on claims absent from the cited MacTutor pages were replaced (see ## Code Review). Still not quoted on a cited page but kept: the product-plus-one and GCD arithmetic, the parallel postulate and sine 30° (mathematics a player works out, not history claims).
- Engine — `git diff --stat origin/main...HEAD -- src/engine` printed nothing.
- Roster — eras.md Era 1 vs level: 6/6 names in order, lat/lon exact (Babylon 32.54,44.42; Thebes 25.7,32.64; Alexandria 31.2,29.92; Syracuse 37.08,15.29; Kusumapura 25.59,85.14; Jiankang 32.06,118.8).

## Docs Impact

- docs/content.md — N/A: format unchanged; its "only base map today is modern-world" stays true.
- docs/content/eras.md — N/A: the level follows it; the map deviation (modern-world for now) is a recorded decision and goes in the PR body.
- storyline.md — N/A: no decision changes (decision 9 already says placeholders stay until the content track lands).

## Size

Estimate: L by line count (one JSON file, about 550–650 lines, all content data; no code).
Measured (pr-size.sh main, source: numstat): prod 591 lines / 1 file (src/content/levels/02-ancient.json) → L, as estimated. Tests: 16 lines (levels.test.ts). State folder not budgeted.
Re-measured at P4 (HEAD 867d383): prod 591 lines / 1 file → L, same bucket as estimated.

## Worktrees

- /Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-13-content-questions · feat/issue-13-content-questions · PR #? (own, created)

## Implementation Summary

### What changed and why

- src/content/levels/02-ancient.json — new Era 1 Ancient level (order 2, modern-world map): 6 locations from eras.md, each with a 3-paragraph card and 10 questions with hint and explanation; non-numeric options shuffled so answers don't cluster.
- src/content/levels/levels.test.ts — new content-track block for every non-placeholder level.
- src/content/levels/02-ancient.json — wording tightened after the MacTutor fact check (no answer changed).

### Review findings accepted as-is

### Unresolved / deferred findings
