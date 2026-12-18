# Issue #31 context

## Decisions

- Branch feat/issue-31-current-question from origin/main at 7de5bf6. decided by: default
- The current question lives in `Progress.current[levelId][geographyId]` under the existing `world-maths.progress` key, so Reset progress clears it. Saves without it load with `current = {}` and keep done and failed. decided by: default
- Only the question picked by Next question / Try again is saved. A card opened fresh saves nothing, since the file-order fallback gives the same question. decided by: default
- A fail clears the location's current question. A player who fails the current question and closes the card before pressing Next question reopens on the first question not failed (today's rule), not on the failed one. After a restart (all failed), that fallback can be the question just failed. decided by: default
- A done location ignores the saved current question and opens as before (first question not failed, with the stamp). The saved entry is left in place: harmless, and Reset clears it. decided by: default
- A saved id no longer in the pool (content changed) falls back to today's rule. decided by: default

## Gates

- Plan review: skipped (CLAUDE.md, under ~200 lines; about 64 prod lines in 4 files)
- Gate 1 / Gate 3: not asked (background run; decisions listed for the PR)
- Story pre-flight: pass — no stories (acceptance criteria only; engine follow-up from #25)
- Tracker: GitHub only
- CI: none; `npm run verify` is the gate

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
Reviewed head: 86339f6
MATERIAL_FINDINGS: false
- [major] [test] legacy-save fixture had `failed: {}`, so a loader dropping failed ids when `current` is missing would pass → fixed in ff2daab (non-empty failed list, asserted kept)
- [major] [test] LocationCard "opens on currentId and reports…" repeated App/rotation coverage and its name overstated it → removed in ff2daab. Kept "reports the question it moves to after a fail" (the prop's contract, same style as the onFail tests) and the accomplished + currentId test.
- [major] [test] App "reopens on the first question not failed…" passed even if recordFail kept the current id → removed in ff2daab; progress and rotation tests guard both rules.

Round 2: not run. The fixes only removed two tests and strengthened one fixture, as the reviewer suggested.

## Test Evidence

Each new test was seen failing on a deliberate break (reverted after), at 86339f6:
- App doesn't pass currentId → App "reopens a card on the question it moved to…" failed
- loadProgress drops current → progress "progress survives a save and load", App "reopens a card…" failed
- firstQuestion takes a failed current id → rotation "opens on the current question unless…" failed
- recordFail keeps current → progress "recordFail clears the current question of that location only" failed
- card doesn't report the move → LocationCard "reports the question it moves to after a fail", App "reopens a card…" failed
- accomplished card uses currentId → LocationCard "starts accomplished…" failed
- npm run verify at ff2daab: check, 102 tests, build pass

## Story Evidence

npm run dev (port 5191), playwright-core driving local Chrome headless, fresh localStorage, level 1 (Alexandria):
- Opened on strawberry-rs; two wrong picks, Next question → mammal-ms (evidence/1-moved-on.png)
- Close, reopen → mammal-ms (evidence/2-reopened.png). Before this change it reopened on the second question in file order.
- Reload: saved `{"levelId":null,"done":{},"failed":{"placeholder":{"alexandria":["strawberry-rs"]}},"current":{"placeholder":{"alexandria":"mammal-ms"}}}`; reopen → mammal-ms (evidence/3-after-reload.png)
- Reset progress, reopen → strawberry-rs

## Docs Impact

- docs/content.md: a reopened card shows the question the player moved to
- storyline.md: N/A, decision 6 unchanged

## Size

S: prod 31+5 progress.ts, 7+3 rotation.ts, 12+2 LocationCard.tsx, 4 App.tsx (about 64 lines, 4 files)

## Implementation Summary

### What changed and why
See Decisions. Progress gains `current`; `currentAt`/`setCurrent`; `recordFail` clears it; `firstQuestion` takes an optional current id; LocationCard takes `currentId`/`onQuestionChange`; App wires them.

### Review findings accepted as-is
- Keeping one callback test in LocationCard (see Code Review).

### Unresolved / deferred findings
none
