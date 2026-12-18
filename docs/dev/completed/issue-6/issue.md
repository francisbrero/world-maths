# #6 The map changes from one level to the next

Labels: engine, content

## Context

V1: completing a level moves the map to the next era (storyline.md, Versions; decision 4). Ancient levels should show places like Mesopotamia and Alexandria; modern levels show modern countries.

## Goal

- A map registry in `src/engine/`: base map id to map data. `WorldMap` draws the base map named by the level's `map` field.
- At least two base maps: an ancient world map with era names, and the modern world map from #2.
- The two placeholder levels use different maps.
- A transition when moving to the next level (a fade is enough).
- Pins still place from lat/long, so content needs nothing else.

Possible source for historical borders: the `historical-basemaps` GeoJSON project. Check its license before using it.

## Acceptance criteria

- [ ] Level 1 and level 2 show visibly different base maps.
- [ ] Map data source and license noted in the PR.
- [ ] `npm run verify` passes.

## Out of scope

More than two base maps.

## Dependencies

Blocked by: #5
