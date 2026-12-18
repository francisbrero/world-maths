# #13 Content: facts and 10 questions for each location

Labels: content

## Context

The content track (storyline.md, Content track) fills the game with real facts and questions, in parallel with V2. Once #11 lands, each level file added here shows up in the game with no code change.

## Goal

For each era in `docs/content/eras.md` (#12), one level file in `src/content/levels/` following `docs/content.md` (#11):

- each location's card: title, date and a short history (2 or 3 paragraphs);
- 10 multiple-choice questions per location, tied to its breakthrough, each with a hint and an explanation;
- questions a curious teen or adult can answer in under 2 minutes without a calculator.

One PR per era keeps reviews small.

## User Stories

### Story 1: An era's locations carry real history and questions

As a player, when I open a location in an era, I read a true history card about its breakthrough and get one of 10 multiple-choice questions on it, each with a hint and an explanation, so I learn the history as I play.

## Acceptance criteria

- [ ] **Story 1:** The era's level file loads through the game's level loader with every location's card (title, date, 2–3 paragraphs) and 10 questions, each with 2+ options, a hint and an explanation.

- [ ] **Story 1:** Each era's level file passes `npm test`.
- [ ] **Story 1:** Every fact matches the sources in `docs/content/eras.md`; every answer is worked out in the PR.
- [ ] **Story 1:** No engine changes.

## Out of scope

New base maps beyond the ones the engine supports; ask in a new issue.

## Dependencies

Blocked by: #11, #12



## Comments


