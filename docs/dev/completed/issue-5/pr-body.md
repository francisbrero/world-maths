## Summary

Closes #5. Complete for this slice. The game now has two placeholder levels, played in order. Level 2 stays locked until every location in level 1 is accomplished. Finishing a level shows a "Next level" button in the completion banner, and the player's level and done locations are kept in localStorage across reloads. A "Reset progress" button starts over from level 1.

**What changes**

- `src/engine/progress.ts` (new) stores the level the player is on and the done locations per level. It also holds the unlock rule (a level is playable once every earlier level is complete) and load/save under one localStorage key. Saved data that can't be read counts as no progress. Completed levels are worked out from the done locations, not stored separately.
- `src/App.tsx` plays the current level, saves after every change, and adds the Next level and Reset progress buttons. On the last level the banner says every level is done and shows no button.
- `src/content/levels/02-placeholder.json` adds level 2: a Babylon pin with the same lorem card and strawberry question.

**Decisions**

The stories were added to the issue at intake (user), the size was confirmed as M (user), and the plan was approved (user). Assumed defaults, which you accepted at plan approval (change any):

1. A "Next level" button, not an automatic jump.
2. No level picker or locked-level list on screen, since the timeline is #7.
3. On the last level, no Next button.
4. Level 2 is Babylon.
5. Reset has no confirmation dialog.

**Follow-up and caveats:** none blocking. The map doesn't change between levels yet (#6), and there is no timeline (#7). Accepted review finding: a level id that matches a JavaScript built-in name (such as `constructor`) would break the done lookup. Level ids come from content and none match.

Size: M, 192 production lines in 4 files (estimate M).

## Evidence

- **Story 1** (levels unlock in order) -> pass. A unit table covers the unlock rule: nothing done, partly done, and level 1 done. An App test plays level 1 and then clicks Next level. In headless Chrome against `npm run dev`, there was no Next level button and no Babylon pin until Alexandria was done, and Next level then showed "Placeholder level 2" with Babylon ([level 1 done](https://github.com/francisbrero/world-maths/blob/ff07e4da512799588007452824d5d50378038964/docs/dev/active/issue-5/evidence/1-level1-complete.png), [level 2](https://github.com/francisbrero/world-maths/blob/ff07e4da512799588007452824d5d50378038964/docs/dev/active/issue-5/evidence/2-level2.png)).
- **Story 2** (progress survives a reload) -> pass. Unit save/load and unreadable-data tests, plus an App test that remounts the app. In the browser, reloading kept level 1 done and kept the player on level 2 ([screenshot](https://github.com/francisbrero/world-maths/blob/ff07e4da512799588007452824d5d50378038964/docs/dev/active/issue-5/evidence/3-level2-after-reload.png)).
- **Story 3** (reset) -> pass. An App test resets and then remounts. In the browser, Reset went back to level 1 with nothing done, and a reload kept it that way ([screenshot](https://github.com/francisbrero/world-maths/blob/ff07e4da512799588007452824d5d50378038964/docs/dev/active/issue-5/evidence/4-after-reset.png)).
- `npm run verify` (check, 56 tests, build) passed at 730268f. Every commit after that is docs-only. Each new test was seen failing on a deliberate break. There is no CI yet, so the local gate is the only gate.

Code review: 2 rounds by the external reviewer (Codex), no blocking findings. [Supporting evidence](https://github.com/francisbrero/world-maths/pull/20#issuecomment-7854425275)

## Rollback

Revert the merge commit. The only stored data is the `world-maths.progress` localStorage key. Older builds ignore it, so nothing needs cleaning up.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

<!-- harness-review: head=2f1667a0c8266f6f9c852fbb3b5b61ea4e08c683 reviewer=external codex=hg -->

