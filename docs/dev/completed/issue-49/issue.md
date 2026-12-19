# #49 Content: a key fact for every location

Labels: content.

## Context

#46 adds an optional `keyFact` to each location: one striking fact, shown as a pull quote in the story step of the card (at most 160 characters).

## Goal

Write a `keyFact` for every location in all five level files: the most memorable fact from that card's history, in plain words, true to the sources in docs/content/eras.md. Examples: "Archimedes trapped π between 3 10/71 and 3 1/7 using 96-sided polygons." One PR for all five eras is fine.

## Acceptance criteria

- [ ] Every location has a `keyFact` of at most 160 characters that matches its card and sources.
- [ ] No engine changes.
- [ ] `npm run verify` passes.

## Dependencies

Blocked by: #46
