# Plan: issue #31, remember the current question

Short plan (CLAUDE.md: under ~200 lines, plan review skipped).

## Summary
A card that moved on after a fail forgets where it was when closed: it reopens on the first
question not failed, in file order. Save the question it moved to with progress and reopen on it.

## Phase 1
- `src/engine/progress.ts`: `Progress.current[levelId][geographyId]` (question id); `currentAt`,
  `setCurrent` (set or clear); `recordFail` clears the location's current question; `loadProgress`
  reads saves without it as `current = {}`.
- `src/engine/rotation.ts`: `firstQuestion(questions, failedIds, currentId?)` opens on `currentId`
  when it is in the pool and not failed, else today's rule.
- `src/engine/LocationCard.tsx`: `currentId` and `onQuestionChange` props; ignore `currentId` when
  accomplished; report the question picked by Next question / Try again.
- `src/App.tsx`: wire both to progress. Reset already replaces progress with `emptyProgress`.
- `docs/content.md`: a reopened card shows the question the player moved to.

## Gates & tests
- Unit: progress (set/clear, recordFail clears, save/load, old saves), rotation (current, failed, unknown id).
- Component: LocationCard opens on currentId, reports the move, ignores currentId when accomplished.
- App: fail q1, move on, close, reopen shows the same question; reload keeps it; Reset clears it;
  a current question failed before moving on falls back to the first not failed.
- Gate: `npm run verify`. storyline.md: N/A, decision 6 unchanged.
