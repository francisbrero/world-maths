# #2 World map with one clickable location

Labels: engine

## Context

V0: the player sees a world map with one location on it (storyline.md, Versions).

## Goal

- A `WorldMap` component in `src/engine/` that draws a world map as SVG and a pin with a label for each geography of a level, placed from its `lat`/`lon`.
- Clicking a pin calls `onSelect(geographyId)`.
- Pins take a state (not done, done) so the loop can show an accomplished location.
- The base map is chosen by the level's `map` id. V0 has only `"modern-world"`; V1 adds others (#6).
- Suggested approach for speed: `d3-geo` for the projection, `topojson-client` and the `world-atlas` 110m countries file.

## User Stories

### Story 1: See where to go

As a player, when I open the game I see a world map across the window with a labelled pin on each place of the level, and the places I have finished look different, so I know where to go next.

### Story 2: Pick a place

As a player, I click a pin, or tab to it and press Enter, to choose that place, so the game can open its card.

## Acceptance criteria

- [ ] **Story 1:** The map renders and scales to the window width.
- [ ] **Story 1:** The placeholder location from #1 shows as a pin in the right place.
- [ ] **Story 1:** A pin in the done state looks different from one not done (component test).
- [ ] **Story 2:** Clicking the pin calls `onSelect` with its id (component test).
- [ ] **Story 2:** Pins are buttons reachable by keyboard.

`npm run verify` passes.

## Out of scope

Zoom and pan, other base maps, the card.

## Dependencies

Blocked by: #1


## Comments


