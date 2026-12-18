## Supporting evidence

Latest head: ff07e4d (verified tree at 730268f; commits after it change only `docs/dev/active/issue-5/`).

### Tests per story
- Story 1: `src/engine/progress.test.ts › level 2 is unlocked only when every location in level 1 is done: %s` (4 rows), `› moveToLevel refuses a locked level and moves to an unlocked one`, `› currentLevelIndex falls back to the first level for %s` (3 rows), `› completing level 1 after a stale save to level 2 still stops on level 1`; `src/App.test.tsx › keeps level 2 locked until level 1 is complete, then moves on with Next level`. Red on: `isLevelUnlocked` returning true (5 failed); `markDone` keeping the old `levelId` (stale-save test failed).
- Story 2: `progress.test.ts › progress survives a save and load`, `› loadProgress returns empty progress for %s` (nothing stored, not JSON, wrong shape, non-list done ids); `App.test.tsx › restores the level and the done locations after a reload`. Red on: save effect removed (App reload test failed); `loadProgress` ignoring storage (save/load failed); done-list shape check removed (non-list row failed).
- Story 3: `App.test.tsx › Reset progress returns to level 1 with nothing done, also after a reload`. Red on: reset handler not resetting (that test failed).
- Existing guards: the three V0 App tests; `levels.test.ts › ./02-placeholder.json is a valid level`.

### Commands at 730268f
- `npm run check`: pass. `gate-pass: passed in 0s, recorded for tree 7c81784a at 730268f6: npm run check`
- `npm test`: pass, 56 passed (56). `gate-pass: … at 730268f6: npm test`
- `npm run verify` (pre-PR gate): pass. `gate-pass: passed in 1s, recorded for tree 7c81784a at 730268f6: npm run verify`
- Browser: playwright-core driving local Chrome headless against `npm run dev` (port 5175). localStorage after level 2 was `{"levelId":"placeholder-2","done":{"placeholder":["alexandria"]}}`, and after Reset it was `{"levelId":null,"done":{}}`.

### Review record
- Plan review: skipped, under the repo's CLAUDE.md rule for plans under ~200 lines. The progress design went to a second-opinion consult, and the external reviewer agreed.
- Code review r1 external (codex hg), at c3266b3: no blocking findings. Fixed: stale save could skip Next level (525b959); a unit test that overlapped the App reload test was removed; red checks recorded for the storage tests. Accepted: prototype-name level ids (content-controlled, none exist).
- Code review r2 external (codex hg), at 2f1667a: no blocking findings. Fixed: comment backticks (7bb3b7e); the stale verify claim in the handoff was replaced by re-verifying at 730268f.
- Unresolved or deferred findings: none.

### Pre-PR gate
Not skipped: the gate ran on every push of this branch.
