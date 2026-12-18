# World Maths: storyline and product concept

This file is the source of truth for what the game is and how we plan to build it.
Agents and contributors should read it before starting any issue.

## The concept

World Maths is a web game that walks players through the history of mathematics by
exploring a world map.

- **Levels are eras.** Each level covers one big historical era of mathematics.
- **Geographies are the checkpoints.** Within a level, the map highlights the places
  where a major mathematical breakthrough of that era happened.
- **Clicking a geography opens a card.** The card tells the history of what happened
  there: who, when, what was discovered, and why it mattered.
- **Each card has an exercise.** The player gets a short exercise or brain teaser tied
  to that breakthrough.
- **Two tries to pass.** Answering correctly within two tries completes that geography
  for the level.
- **Completing every geography unlocks the next level**, which is the next era.

## Priorities

- **Speed of build over elegance.** The goal is a working demo as soon as possible.
  Coupling services, hard-coding, and taking shortcuts in the stack are acceptable
  when they get us there faster.
- **Engine and content are separate.** The game engine (map, cards, exercises,
  progression) must not hard-code any era, place or question. Content lives in data
  files the engine loads, so new levels, geographies and questions can be added
  without touching engine code.
- **It's a web app.** It runs in the browser.

## First milestone: the end-to-end walking skeleton

The most basic wireframe, and the first thing we build:

1. The player sees a world map.
2. The player clicks one geography.
3. A card opens with the history of what happened there.
4. The player answers the exercise on the card (two tries).
5. The game shows whether the geography is complete.

One level with one geography is enough for this milestone. It proves the whole loop
works end to end.

## Later milestones

These come after the walking skeleton, in this order. Each is a GitHub milestone.

- **M2, playable demo (v0):** several geographies per level, completing a level
  unlocks the next one, a full first era of content, deployed on Vercel.
- **M3, v1:** a map of the era for each level, a pool of 10 questions per
  geography with rotation on retry, and hints on exercises.

## How we work

- **GitHub issues** define the milestones and the functional blocks of the system.
- **One git worktree per issue.** Each issue is built on its own branch in its own
  worktree, then merged through a pull request.
- **Claude automation** comes from the `hg` plugin (our AISDLC setup):
  `/hg:fix-issue <N>` takes an issue through plan, build, review and PR in its
  own worktree. It's trimmed for speed here; see CLAUDE.md.

## Decisions

Settled on 2026-12-18. Change a row here when a decision changes.

| # | Question | Decision |
|---|----------|----------|
| 1 | Stack | Vite + React + TypeScript, static site, no backend, deployed on Vercel |
| 2 | Where content lives | TypeScript files in the repo (`src/content/`), one per level, typed against the engine's content types so `npm run check` catches a malformed file |
| 3 | Player progress | Saved in the browser (localStorage); no accounts |
| 4 | What a "geography" is on the map | **v0:** a pin at a lat/long with a label (e.g. "Mesopotamia") on a modern world map. **v1:** each level shows a map of its era: ancient levels show places like Mesopotamia and Alexandria, the modern era shows modern countries. The level's content names which map it uses |
| 5 | Exercise answer formats | Multiple choice and exact numeric answer |
| 6 | What happens after two wrong answers | **v0:** show the answer and explanation; the geography stays incomplete; the player can retry. **v1:** each geography in each level has a pool of 10 questions, and a retry gets a different question from the pool |
| 7 | Order within a level | Geographies can be done in any order |
| 8 | Audience and difficulty | Curious adults and teens; exercises solvable in under 2 minutes without a calculator |
| 9 | First era for the demo | Ancient mathematics (e.g. Babylon, Egypt, Greece, India, China) |
| 10 | Workflow tooling | The `hg` plugin's AISDLC (`/hg:fix-issue`), trimmed for a personal repo: no CI gate and no releases for now |
