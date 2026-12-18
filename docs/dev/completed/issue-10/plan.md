# Plan: issue #10, question rotation

Short plan (CLAUDE.md: under ~200 lines, plan review skipped).

## Summary
After a failed question (two wrong tries, `onFail` from #9) the card moves to a random question
the player hasn't failed at that location. Failed ids live in saved progress, so a reload never
brings one back. When every question in the pool is failed, the list clears (the card restarts).
Works with a pool of 1. The placeholder level grows to 10 questions.

## Phase 1
- `src/engine/progress.ts`: `Progress.failed[levelId][geographyId]`; `failedAt`, `recordFail` (restart when
  every question in the pool is failed); `markDone` keeps `failed`; `loadProgress` reads old saves with
  `failed = {}`.
- `src/engine/rotation.ts`: `firstQuestion` (first not failed) and `nextQuestion` (random, not failed,
  not current; pool of 1 returns the same question).
- `src/engine/LocationCard.tsx`: `failedIds` prop; "Next question" ("Try again" for a pool of 1) after
  "No tries left.".
- `src/App.tsx`: wire `failedIds` and `onFail` to progress.
- `src/content/levels/01-placeholder.json`: 10 letter-counting questions with hints.
- `docs/content.md`: the card opens on the first question not failed.

## Gates & tests
- Unit: rotation.test.ts (first/next question, pool of 1), progress.test.ts (recordFail, restart, save/load,
  old saves).
- Component: LocationCard.test.tsx (opens on first unfailed, Next question, Try again).
- App: fail all 10 through the UI with no repeat, then restart; failed ids survive a reload.
- Reused guards: App.test.tsx V0 loop and progress tests; levels.test.ts validates the JSON.
- Gate: `npm run verify`. Docs: docs/content.md. storyline.md: N/A, decision 6 unchanged.
