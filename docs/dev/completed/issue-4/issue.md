# #4 Wire the V0 loop: accomplished animation and congratulations banner

Labels: engine

## Context

This closes V0 (storyline.md, Versions): map, click the location, read the card, answer the question, see the card accomplished.

## Goal

- `App` shows the level title and the `WorldMap` from #2.
- Clicking the pin opens the `LocationCard` from #3.
- The right answer plays an animation that marks the card as accomplished (e.g. a stamp or check mark on the card), and the pin on the map shows it's done.
- A banner congratulates the player.
- CSS animations are enough; no animation library needed.

## User Stories

### Story 1: Play the V0 loop

As a player, I click the pin on the map, read the card, pick a wrong answer and then the right one, and see the card stamped accomplished, the pin marked done and a congratulations banner.

## Acceptance criteria

- [ ] **Story 1:** An integration test drives the loop: map, click the pin, pick a wrong answer, pick 3, see the card accomplished and the banner.
- [ ] **Story 1:** Checked in the browser with `npm run dev`; screenshot or short recording in the PR.
- [ ] **Story 1:** `npm run verify` passes.

## Out of scope

Saving progress across reloads (#5), levels.

## Dependencies

Blocked by: #2, #3



## Comments


