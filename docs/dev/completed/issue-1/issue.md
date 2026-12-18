# #1 Content format and the placeholder level

Labels: engine, content

## Context

V0 is the walking skeleton (storyline.md, Versions). The engine must never hard-code an era, place or question, and the content track will later add levels as data files that the game loads without code changes (decision 2). This issue sets that format and ships the one placeholder level V0 needs.

## Goal

- `src/engine/types.ts`: the content types. Suggested shape:
  - `Level`: `id`, `order`, `title`, `period` (display text), `map` (a base map id; V0 has only `"modern-world"`), `geographies`.
  - `Geography`: `id`, `name`, `lat`, `lon`, `card` (`title`, `date`, `history` as paragraphs), `questions`.
  - `Question`: `id`, `prompt`, `options`, `answerIndex`, optional `hint` and `explanation`. Multiple choice only for now.
  - `questions` is a list with stable ids from the start: V0 uses the first one, V2 rotates through a pool of 10 and remembers which ids were failed.
- A level is a JSON file in `src/content/levels/`. A validation function in `src/engine/` checks a parsed file against the types and throws an error naming the file and field.
- `src/content/levels/01-placeholder.json`: one level with one geography at any location, a lorem ipsum card, and one question: "How many Rs are there in strawberry?" with the options 1, 2, 3 and "I don't know". The right answer is 3.
- A `checkAnswer(question, optionIndex)` function.

## Acceptance criteria

- [ ] The placeholder level loads and passes validation.
- [ ] Tests: validation rejects a malformed level with a useful message; `checkAnswer` accepts 3 and rejects 1, 2 and "I don't know".
- [ ] No file in `src/engine/` names a specific place or question.
- [ ] `npm run verify` passes.

## Out of scope

Rendering, automatic discovery of many level files (#11), real content.

## Dependencies

Blocked by: none


## Comments


