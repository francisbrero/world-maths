# #9 Two tries per question, with a hint after the first wrong answer

Labels: engine

## Context

V2 (storyline.md, Versions; decision 6): the player gets two tries on a question, and a hint after the first wrong answer.

## Goal

- On the first wrong answer, the card shows the question's `hint` and allows one more try.
- On the second wrong answer, the question is failed. This issue only reports the failure to the caller (`onFail(questionId)`); #10 decides what comes next.
- A right answer on either try completes the card as in V0.
- A placeholder hint on the placeholder question.

## User stories

### Story 1: Two tries with a hint

As a player, when I pick a wrong answer on a card, I see the question's hint (or a plain "one more try" when the question has none) and can pick once more. A right answer on either try completes the card; a second wrong answer ends the question.

## Acceptance criteria

- [ ] **Story 1:** Component tests: right on the first try, right on the second try after the hint, wrong twice calls `onFail`.
- [ ] **Story 1:** A question without a hint still allows the second try.
- [ ] **Story 1:** `npm run verify` passes.

## Out of scope

Choosing the next question (#10).

## Dependencies

Blocked by: #4


## Comments


