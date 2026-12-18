# #5 Two levels: completing one unlocks the next, progress saved

Labels: engine, content

## Context

V1 introduces levels (storyline.md, Versions). Each of two levels has one location with the same placeholder card and question as V0.

## Goal

- A second placeholder level file in `src/content/levels/`, with a different location and the same card and question.
- The game plays levels in their `order`. A level is locked until the one before it is complete.
- When a level is complete, the game moves on to the next one.
- Progress (accomplished locations, completed levels) is saved in localStorage behind a small module in `src/engine/` and survives a reload.
- A "Reset progress" control, so the demo can be replayed.

## User Stories

### Story 1: Levels unlock in order
As a player, I can't play level 2 until every location in level 1 is accomplished, and finishing level 1 offers "Next level", which takes me to level 2.

### Story 2: Progress survives a reload
As a player, when I reload the page I come back on the same level with the same locations marked done.

### Story 3: Reset progress
As someone demoing the game, I can press "Reset progress" to clear saved progress and start again from level 1 with nothing done.

## Acceptance criteria

- [ ] **Story 1:** Level 2 is locked until every location in level 1 is accomplished; completing level 1 shows a "Next level" button that moves the game to level 2.
- [ ] **Story 2:** After accomplishing a location or a level and reloading, the game opens on the same level with the same locations done.
- [ ] **Story 3:** "Reset progress" clears saved progress and returns the game to level 1 with no location done.

## Done when

- [ ] Tests: level 2 is locked until level 1 is complete; progress survives a reload; reset clears it.
- [ ] `npm run verify` passes.

## Out of scope

The map changing between levels (#6), the timeline (#7).

## Dependencies

Blocked by: #4




## Comments


