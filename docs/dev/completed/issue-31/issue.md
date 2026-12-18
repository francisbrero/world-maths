# #31 Remember the current question when a card is reopened

Labels: engine

## Context

From #10 (PR #25). A card opens on the first question, in file order, that the player hasn't failed. So a player who fails question 1, moves to question 7, then closes and reopens the card sees question 2, not 7.

## Goal

- Save the current question id per location with the rest of the progress.
- Reopening a card shows that question, unless it has since been failed, or the location is done.
- Progress saved before this change still loads (no current question saved: fall back to today's behaviour).
- Reset progress clears it.

## Acceptance criteria

- [ ] Test: fail question 1, move on, close, reopen: the same question as before closing is shown.
- [ ] Test: a reload keeps the current question.
- [ ] Old saved progress loads without errors.
- [ ] `npm run verify` passes.

## Out of scope

Changing how the next question is picked after a fail.

## Dependencies

Blocked by: none


Comments: none
