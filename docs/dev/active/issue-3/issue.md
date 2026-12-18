# #3 Location card with a multiple-choice question

Labels: engine

## Context

V0: clicking the location opens a card with placeholder text and a placeholder test (storyline.md, Versions).

## Goal

A `LocationCard` component in `src/engine/` that takes a geography and:

- shows the card title, date and history (lorem ipsum for now);
- shows the first question with one button per option (for the placeholder: 1, 2, 3, "I don't know");
- on a wrong answer, says it's not right and lets the player pick again;
- on the right answer, calls `onComplete(geographyId)`;
- can be closed.

## User Stories

### Story 1: Answer a location card

As a player, I open a location card, read its title, date and history, pick answers until I get the question right, and can close the card.

## Acceptance criteria

- [ ] **Story 1:** Component tests: a wrong pick shows feedback and allows another pick; the right pick calls `onComplete` once. a wrong pick shows feedback and allows another pick; the right pick calls `onComplete` once.
- [ ] **Story 1:** the card shows the geography's title, date, history and first question, and a Close button calls `onClose`.
- [ ] **Story 1:** `npm run verify` passes.

## Out of scope

Two tries, hints and rotation (V2), the accomplished animation and banner (#4).

## Dependencies

Blocked by: #1



## Comments


