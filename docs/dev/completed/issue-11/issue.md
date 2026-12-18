# #11 Load every level file automatically

Labels: engine, content

## Context

The content track runs in parallel with V2 and adds eras, locations, facts and questions as data files. The game must pick them up with no code change (storyline.md, Content track; decision 2).

## Goal

- Discover every JSON file in `src/content/levels/` automatically (e.g. Vite's `import.meta.glob`), validate each with the validation from #1, and order levels by `order`.
- A test that validates every content file, so a bad file fails `npm test` with the file and field named.
- `docs/content.md`: a short guide for content authors: the file format, one full example, the rules (stable question ids, 10 questions per location, a hint per question, lat/long, which base map ids exist), and how to check a file (`npm test`).

## User Stories

### Story 1: A new level file appears with no code change
As a content author, I drop a valid level JSON file into `src/content/levels/` and the game loads it as a new level, in `order`, without touching any code.

### Story 2: A bad level file fails the tests clearly
As a content author, when a level file is malformed, `npm test` fails and the message names the file and the field that is wrong.

## Acceptance criteria

- [ ] **Story 1:** Adding a new valid level file shows a new level in the game with no code change (test with a fixture).
- [ ] **Story 2:** A malformed file fails `npm test` with a clear message.
- [ ] **Story 1:** `npm run verify` passes.

## Out of scope

Writing real content (#12, #13). A CMS or loading content from a server.

## Dependencies

Blocked by: #1



## Comments


