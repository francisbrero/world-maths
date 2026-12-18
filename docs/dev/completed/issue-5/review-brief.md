# Handoff → REVIEW   (from P3, 2026-12-18T21:27Z, HEAD e5af113f6345618994dde316410ca61bdf4d2bf7)
## Target
Worktree: /Users/francis/world-maths/.claude/worktrees/issue-5-two-levels-progress
Head: ff07e4da512799588007452824d5d50378038964
Base: main
Pending tasks: none
## Read first
Intent: a second placeholder level (Babylon); src/engine/progress.ts holds the player's level and done locations per level, the unlock rule (a level is playable once every earlier level is complete) and localStorage load/save; App plays the current level, shows "Next level" in the completion banner, saves on every change, and has "Reset progress".
Files: src/engine/progress.ts, src/App.tsx, src/App.css, src/content/levels/02-placeholder.json; tests src/engine/progress.test.ts, src/App.test.tsx
/Users/francis/world-maths/.claude/worktrees/issue-5-two-levels-progress/docs/dev/active/issue-5/plan.md ## Decisions; /Users/francis/world-maths/.claude/worktrees/issue-5-two-levels-progress/docs/dev/active/issue-5/issue.md ## Acceptance criteria
## Settled
Stories 1–3 added (user). Size M (user). Plan approved (user). Defaults: Next level button; no level picker (#7); last level banner without Next; Babylon; reset without confirm. Design A (consult AGREE, external). clearProgress dropped in simplify (reset saves empty progress through the effect).
## Done and verified
check: gate-pass: passed in 0s, recorded for tree c72905fedf0a77ffa481a58ce80ee11db7443005 at 6a9dafec867baadac6fb1daf1e514d6292e6be2c: npm run check
test: gate-pass: passed in 3s, recorded for tree c72905fedf0a77ffa481a58ce80ee11db7443005 at 6a9dafec867baadac6fb1daf1e514d6292e6be2c: npm test
pre-PR gate: gate-pass: passed in 3s, recorded for tree 119f87c6b297c0bf079c6b0144a5e04600b3d71b at e5af113f6345618994dde316410ca61bdf4d2bf7: npm run verify
(superseded: 525b959 and 7bb3b7e changed src after this; P4 verify re-ran on the new head)
## Open
Look hardest at: currentLevelIndex fallback when saved data is stale; App effect saving on mount (StrictMode double-run is idempotent); engine/content separation in progress.ts.
## Do not
Re-raise round 1 #4 (prototype-name level ids): accepted, content-controlled ids.
Flag the missing level picker/timeline (#7) or per-level maps (#6); flag no confirm on reset (default); flag localStorage exceptions in private mode (below the review bar: edge-case browsers).
## Size
Measured M: 189 prod lines, 4 files (numstat)
## Evidence
### Test Evidence
- Story 1 (lock) — src/engine/progress.test.ts "level 2 is unlocked only when every location in level 1 is done: %s" (4 rows: nothing done, partly done, same ids done in level 2 only, level 1 done), "moveToLevel refuses a locked level…", "currentLevelIndex falls back… (nothing saved, unknown level, locked level)", "currentLevelIndex returns a saved unlocked level"; src/App.test.tsx "keeps level 2 locked until level 1 is complete, then moves on with Next level" — pass. red on: isLevelUnlocked → `return true` → 5 failed (incl. "level 1 partly done" row and locked-level fallback)
- Story 2 (reload) — progress.test.ts "progress survives a save and load", "loadProgress returns empty progress for %s" (nothing stored, not JSON, wrong shape, non-list done ids); App.test.tsx "restores the level and the done locations after a reload" (unmount + render = reload) — pass. red on: save effect emptied → App reload test failed (1 failed)
- Story 3 (reset) — App.test.tsx "Reset progress returns to level 1 with nothing done, also after a reload" — pass. red on: reset handler not resetting progress → that test failed (1 failed)
- Reused guards: App.test.tsx V0 tests (3), levels.test.ts "./02-placeholder.json is a valid level"
- Runner: npx vitest run src/App.test.tsx src/engine/progress.test.ts → 21 passed; slowest new test 52 ms (budget 2 s), no Slow lines
- Full suite: npm test → 56 passed
### Story Evidence
- Story 1 — npm run dev (port 5175), playwright-core driving local Google Chrome headless (scratch install, removed after): fresh localStorage, click Alexandria, pick "3", Close, then Next level — caller: the app in the browser (dev server) — observed: at start no "Next level" button and no Babylon pin; after completing, banner "Level complete! You finished Placeholder level." with "Next level"; after Next level the heading is "Placeholder level 2" with the Babylon pin and no Alexandria pin. Screenshots: evidence/1-level1-complete.png, evidence/2-level2.png
- Story 2 — same run: reload with level 1 complete → still "Placeholder level", pin "Alexandria (done)", banner with Next level; reload on level 2 → still "Placeholder level 2"; localStorage world-maths.progress = {"levelId":"placeholder-2","done":{"placeholder":["alexandria"]}}. Screenshot: evidence/3-level2-after-reload.png
- Story 3 — same run: Reset progress → "Placeholder level", pin "Alexandria" (not done), no banner; reload → unchanged, saved = {"levelId":null,"done":{}}. Screenshot: evidence/4-after-reset.png
### Docs Impact
- storyline.md — N/A: decision 3 already says progress lives in localStorage from V1; V1 description matches (map change #6, timeline #7 still to come)
- docs/content.md — N/A: level format unchanged; a level file is still all it takes
- AGENTS.md, README.md — N/A: no layout or command change
