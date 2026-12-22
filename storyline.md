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

## Versions

We build in small versions. Each one is a GitHub milestone, and each works end to
end before the next starts.

### V0: walking skeleton

- A world map with one location.
- Clicking it opens a card with placeholder (lorem ipsum) text and a placeholder
  multiple-choice question: "How many Rs are there in strawberry?" with the options
  1, 2, 3 and "I don't know".
- Picking the right answer plays an animation that marks the card as accomplished,
  and a banner congratulates the player.

### V1: levels and the timeline

- Two levels, each with one location and the same placeholder card and question.
- Completing a level moves the map on to the next level: the map changes with
  the era.
- A horizontal timeline shows the player moving through history and lets them go
  back to levels they have completed.

### V2: two tries, hints and question rotation

- Two tries per question, with a hint after the first wrong answer.
- After two wrong tries, the card rotates to one of the location's 9 other
  questions, never one the player has already failed.
- If the player fails all 10 questions, the card restarts. That's acceptable.

### Content track (in parallel with V2)

- Fill in the eras, locations, facts and questions (10 per location, with hints).
- Content is data files the game loads automatically, so adding content needs no
  code change.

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
| 2 | Where content lives | One JSON file per level in `src/content/levels/`, validated against the engine's types and discovered automatically, so the content track adds files without touching code |
| 3 | Player progress | Saved in the browser (localStorage) from V1; no accounts |
| 4 | Map | **V0:** a pin at a lat/long on a modern world map. **V1:** each level names its base map and the map changes as the player moves to the next level: ancient levels show places like Mesopotamia and Alexandria, the modern era shows modern countries |
| 5 | Question format | Multiple choice. **Game cards:** also put-in-order, estimate on a slider, a short typed answer, and tap the right spot on a figure (docs/game-cards.md) |
| 6 | Wrong answers | **V0 and V1:** the card says the answer is wrong and the player can pick again. **V2:** two tries with a hint after the first wrong one; after two wrong tries, rotate to one of the other 9 questions, never one already failed; all 10 failed restarts the card |
| 7 | Order within a level | Locations can be done in any order |
| 8 | Audience and difficulty | Curious adults and teens; questions answerable in under 2 minutes without a calculator |
| 9 | First eras | The placeholder levels are gone (#26): the game opens on the Ancient level (`01-ancient.json`, order 1) and era N of the list is order N. Five eras, each with 3 to 6 locations, are listed in [docs/content/eras.md](docs/content/eras.md) (#12) |
| 10 | Workflow tooling | The `hg` plugin's AISDLC (`/hg:fix-issue`), trimmed for a personal repo: no CI gate and no releases for now |
| 11 | Visual style | **Editorial atlas** (#45): warm paper background (#F6F1E7), surface #FFFDF8, deep ink text (#1F2A37), one terracotta accent (#B4532A), Fraunces serif headings and Inter sans body text, both self-hosted. Light theme only. The design tokens live in `src/index.css`, the shared Button, Chip and IconButton in `src/engine/ui/` |
| 12 | Card layout | **Story, Try it, then challenge** (#45, #61): the card is a side panel (a bottom sheet on phones) with step tabs at the top. The story is a carousel of 2 to 4 beats, each a drawn visual above a short text; Try it is a hands-on explorable with a takeaway; the challenge has large answer tiles. Every card opens on the story. The contract is [docs/game-cards.md](docs/game-cards.md) |
