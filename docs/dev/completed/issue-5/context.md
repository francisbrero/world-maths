## Decisions

- Built inline rather than through a builder subagent: ~190 prod lines with full context already loaded; one session, no concurrent builds (2026-12-18)
- Kept mirror site: src/App.tsx doneIds (3 hits) — these are the updated sites, now derived from progress
- Kept mirror site: src/App.test.tsx:7 `levels[0]` — the V0 tests deliberately exercise the first level
- Plan approved, frozen; assumed defaults (1)–(5) accepted unchanged (user, 2026-12-18)
- Add three stories to issue #5 (levels unlock in order; progress survives a reload; reset progress) (user, 2026-12-18)
- Requirements as written and size M confirmed (user, 2026-12-18)
- Technical: one module src/engine/progress.ts (pure model + unlock rule + localStorage load/save/clear), stored shape {levelId, done: {levelId: geographyIds[]}}, completed levels derived, malformed data → empty progress (decision-consult AGREE, external, 2026-12-18)
- Plan review loop skipped if the plan estimate stays under ~200 lines (repo CLAUDE.md, "Keep plans short")
- Branch base: main (issue-base.sh); branch feat/issue-5-two-levels-progress (labels engine, content carry no type; feat chosen).
- Level complete → the banner gains a "Next level" button that moves the game to the next level in `order` (not an instant auto-jump, so the V0 banner and stamp are still seen). decided by: default
- "Locked" is an engine rule (a level is playable only once every earlier level is complete); the UI shows no level picker or locked list in this issue, since the timeline that lets players move between levels is #7. decided by: default
- After the last level is complete, the banner says every level is done and there is no "Next level" button. decided by: default
- Level 2 placeholder: `02-placeholder.json`, id `placeholder-2`, order 2, one location Babylon (lat 32.5364, lon 44.4209), same lorem card and strawberry question, map `modern-world`. decided by: default
- "Reset progress" is a plain button with no confirm dialog; it clears saved progress and returns to the first level. decided by: default

## Gates

- PR: https://github.com/francisbrero/world-maths/pull/20
- Gate 3: open the PR (user, 2026-12-18)
- Build: done 2026-12-18T21:27Z e5af113f6345618994dde316410ca61bdf4d2bf7
Simplify: by hand on src/App.tsx, src/App.css, src/engine/progress.ts, src/engine/progress.test.ts, src/App.test.tsx, 02-placeholder.json: removed clearProgress (redundant with the save effect) and its test; stale words 0/0
  mirror: 3 hits: git grep -n -w doneIds -- src/App.tsx
  mirror: 1 hits: git grep -n -F 'levels[0]' -- src
  stale: 0 hits: git grep -n -F 'levels[0]' -- src/App.tsx
  PLAN_GREPS 3 greps; mirror 4 hits; stale 0 hits
  check: npm run check → exit 0, gate-pass: passed in 0s, recorded for tree c72905fedf0a77ffa481a58ce80ee11db7443005 at 6a9dafec867baadac6fb1daf1e514d6292e6be2c: npm run check
  test: npm test → exit 0, Tests  56 passed (56), gate-pass: passed in 3s, recorded for tree c72905fedf0a77ffa481a58ce80ee11db7443005 at 6a9dafec867baadac6fb1daf1e514d6292e6be2c: npm test
- Blockers: READY francisbrero/world-maths#5 after francisbrero/world-maths#4
- Nothing-left check: NOTHING_MERGED francisbrero/world-maths#5
- Existing commits: none
- Story pre-flight: gap (resolved) — the issue declared no stories; three stories added to the issue body (user, 2026-12-18). The two general criteria (Tests…, `npm run verify` passes) moved verbatim to a `## Done when` section; spec-sections.sh now prints RESULT pass
- Tracker: GitHub only, no `Jira:` line; story sync skipped
- Gate B: GATE_B_NOT_VERIFIED (no marker)
- Gate 1: asked — stories: add the three drafted stories now (user, 2026-12-18); requirements and size M confirmed (user, 2026-12-18)

## Plan Review

- Skipped: repo CLAUDE.md "Skip the plan review loop for changes under about 200 lines"; plan estimate ~175 prod lines (M). plan-greps.sh: PLAN_GREPS 3 greps; mirror 6 hits; stale 1 hits.

## Code Review

### Round 1
Round: 1/2
Reviewer: external (codex hg)
Reviewed head: c3266b3df58956b17bdc8cb65e8783793f8bd252
MATERIAL_FINDINGS: false
- 1 [major] stale save on level 2 then completing level 1 jumps to level 2 without Next → fixed in 525b95972596f7f4626d0bfacab32029469a5a4e (markDone sets levelId; test "completing level 1 after a stale save to level 2 still stops on level 1"; red on: markDone keeping progress.levelId → that test failed)
- 2 [major] [test] storage unit tests had no recorded negative check → fixed (evidence only, no code): red on: loadProgress reading 'null' → "progress survives a save and load" failed; red on: done-list shape check removed → "loadProgress returns empty progress for a non-list of done ids" failed
- 3 [major] [test] "currentLevelIndex returns a saved unlocked level" overlaps the App reload test → fixed in 525b95972596f7f4626d0bfacab32029469a5a4e (removed; App.test "restores the level and the done locations after a reload" guards it)
- 4 [major] [out-of-scope] own-property lookup for level ids like "constructor" → accepted: level ids are content-controlled and none collides with an Object.prototype name; below the review bar (edge case nobody can hit in normal play)

## Post-PR Review

### Round 1
Round: 1/2
Reviewer: external (codex hg)
Reviewed head: ff07e4da512799588007452824d5d50378038964
prev: 2f1667a0c8266f6f9c852fbb3b5b61ea4e08c683
MATERIAL_FINDINGS: false
- 1 [minor] context.md cited a ## Verification section that was missing → fixed: section added (state folder only, committed with the archive)
Converged at: ff07e4da512799588007452824d5d50378038964
Marker: <!-- harness-review: head=ff07e4da512799588007452824d5d50378038964 reviewer=external codex=hg -->

### Round 2
Round: 2/2
Reviewer: external (codex hg)
Reviewed head: 2f1667a0c8266f6f9c852fbb3b5b61ea4e08c683
prev: c3266b3df58956b17bdc8cb65e8783793f8bd252
MATERIAL_FINDINGS: false
- 1 [major] [test] handoff claimed post-verify commits were docs-only, but 525b959 changed src → fixed by re-verifying at P4 §2 (recorded under ## Verification); handoff line corrected
- 2 [minor] literal backslashes in markDone JSDoc → fixed in 7bb3b7eb396da76d5edb2ae1cc093a6122b26881
Converged at: 2f1667a0c8266f6f9c852fbb3b5b61ea4e08c683
Marker: <!-- harness-review: head=2f1667a0c8266f6f9c852fbb3b5b61ea4e08c683 reviewer=external codex=hg -->

## In-flight Re-check

## CI Green Gate

- No CI in this repo. required-checks.sh 20 → "MISSING none / REQUIRED: pending none" (exit 1): the profile's only required-check row is the literal `none`. Per the repo CLAUDE.md ("No CI yet … the local pre-PR gate is the gate. Report the PR as done once it is open and verify passed"), the gate is npm run verify at 730268f (pass) plus the push hook.

## Verification

HEAD 730268f616daa558ac06e437a69cf211d66355c5 (verify subagent, edited nothing; tree clean)
CHECK: pass — gate-pass: passed in 0s, recorded for tree 7c81784a478ebc39badace44ac733bad5ab60afb at 730268f616daa558ac06e437a69cf211d66355c5: npm run check
TEST: pass — Tests  56 passed (56) — gate-pass: passed in 1s, recorded for tree 7c81784a478ebc39badace44ac733bad5ab60afb at 730268f616daa558ac06e437a69cf211d66355c5: npm test
PRE_PR: pass — gate-pass: passed in 1s, recorded for tree 7c81784a478ebc39badace44ac733bad5ab60afb at 730268f616daa558ac06e437a69cf211d66355c5: npm run verify

## Test Evidence

- Story 1 (lock) — src/engine/progress.test.ts "level 2 is unlocked only when every location in level 1 is done: %s" (4 rows: nothing done, partly done, same ids done in level 2 only, level 1 done), "moveToLevel refuses a locked level…", "currentLevelIndex falls back… (nothing saved, unknown level, locked level)", "currentLevelIndex returns a saved unlocked level"; src/App.test.tsx "keeps level 2 locked until level 1 is complete, then moves on with Next level" — pass. red on: isLevelUnlocked → `return true` → 5 failed (incl. "level 1 partly done" row and locked-level fallback)
- Story 2 (reload) — progress.test.ts "progress survives a save and load", "loadProgress returns empty progress for %s" (nothing stored, not JSON, wrong shape, non-list done ids); App.test.tsx "restores the level and the done locations after a reload" (unmount + render = reload) — pass. red on: save effect emptied → App reload test failed (1 failed)
- Story 3 (reset) — App.test.tsx "Reset progress returns to level 1 with nothing done, also after a reload" — pass. red on: reset handler not resetting progress → that test failed (1 failed)
- Reused guards: App.test.tsx V0 tests (3), levels.test.ts "./02-placeholder.json is a valid level"
- Runner: npx vitest run src/App.test.tsx src/engine/progress.test.ts → 21 passed; slowest new test 52 ms (budget 2 s), no Slow lines
- Full suite: npm test → 56 passed

## Story Evidence

- Story 1 — npm run dev (port 5175), playwright-core driving local Google Chrome headless (scratch install, removed after): fresh localStorage, click Alexandria, pick "3", Close, then Next level — caller: the app in the browser (dev server) — observed: at start no "Next level" button and no Babylon pin; after completing, banner "Level complete! You finished Placeholder level." with "Next level"; after Next level the heading is "Placeholder level 2" with the Babylon pin and no Alexandria pin. Screenshots: evidence/1-level1-complete.png, evidence/2-level2.png
- Story 2 — same run: reload with level 1 complete → still "Placeholder level", pin "Alexandria (done)", banner with Next level; reload on level 2 → still "Placeholder level 2"; localStorage world-maths.progress = {"levelId":"placeholder-2","done":{"placeholder":["alexandria"]}}. Screenshot: evidence/3-level2-after-reload.png
- Story 3 — same run: Reset progress → "Placeholder level", pin "Alexandria" (not done), no banner; reload → unchanged, saved = {"levelId":null,"done":{}}. Screenshot: evidence/4-after-reset.png

## Docs Impact

- storyline.md — N/A: decision 3 already says progress lives in localStorage from V1; V1 description matches (map change #6, timeline #7 still to come)
- docs/content.md — N/A: level format unchanged; a level file is still all it takes
- AGENTS.md, README.md — N/A: no layout or command change

## Size

- P4 measured: source numstat; prod src/App.css 34, src/App.tsx 53, src/content/levels/02-placeholder.json 36, src/engine/progress.ts 69 = 192 lines, 4 files → M (estimate M)
- Measured: source numstat; prod src/App.css 34, src/App.tsx 53, src/content/levels/02-placeholder.json 36, src/engine/progress.ts 66 = 189 lines, 4 files → M (estimate M)
- Estimate (P1): M — about 150–220 prod lines over ~5 files (new engine progress module, App.tsx wiring, App.css, a second level JSON).

## Worktrees

/Users/francis/world-maths/.claude/worktrees/issue-5-two-levels-progress · feat/issue-5-two-levels-progress · (own, created)

## Implementation Summary

### What changed and why

- src/engine/progress.ts — Progress {levelId, done per level}; isLevelComplete, isLevelUnlocked, currentLevelIndex, markDone, moveToLevel; loadProgress/saveProgress under key world-maths.progress (unreadable data → empty progress)
- src/content/levels/02-placeholder.json — level 2 (placeholder-2, order 2), Babylon, same lorem card and strawberry question
- src/App.tsx — progress state loaded from localStorage and saved in an effect; plays currentLevelIndex; "Next level" in the banner when a next level exists, "You finished every level." on the last; "Reset progress" button sets empty progress (the effect saves it)
- src/App.css — header with reset button, Next level button in banner
- src/App.test.tsx — localStorage cleared between tests; three story tests; src/engine/progress.test.ts — unit tests for the rule and storage
- Code review fix 525b959: markDone also sets levelId to the level being played, so a stale save can't skip Next level
- Simplify removed clearProgress: reset saving empty progress through the effect already clears what's stored

### Review findings accepted as-is

- Code review round 1 #4: prototype-name level ids (e.g. "constructor") would break the done lookup; content-controlled, none exist

### Unresolved / deferred findings
