# Plan for #6: the map changes with the era

Size: S. Plan review skipped (CLAUDE.md: under about 200 lines).

- `src/engine/maps.ts`: the registry maps a base map id to `{ theme, shapes, labels, graticule }`.
  `modern-world` = Natural Earth countries (as in #2). `ancient-world` = Natural Earth land
  (no modern borders), a graticule, and region names read from `src/content/maps/ancient-world.json`.
- `src/engine/WorldMap.tsx`: draws the named base map; region names are SVG text placed with
  the same projection as pins; `data-map` and `data-theme` on the root.
- `src/engine/WorldMap.css`: parchment theme for `ancient`; a 600 ms fade-in on mount
  (off under reduced motion).
- `src/App.tsx`: `key={level.id}` on `WorldMap`, so each new level remounts the map and fades in.
- `01-placeholder.json` uses `ancient-world`; `02-placeholder.json` keeps `modern-world`.
- Tests: WorldMap draws each base map and places region names and pins from lat/lon on both;
  every level names a known base map; the placeholder levels use different maps; App draws
  level 2 on its own map after Next level.
- Docs: `docs/content.md` Base maps section (ids, data source and licence).

## Decisions

- Map data: Natural Earth 1:110m land (public domain) via world-atlas (ISC), already a dependency.
  Not historical-basemaps: it is GPL-3.0, and this repo has no licence chosen. decided by: default
- Ancient map look: land without borders, parchment colours, graticule, region names of the
  era (Carthage, Greece, Scythia, Egypt, Mesopotamia, Arabia, Persia, India, China). decided by: default
- Region names live in a content data file, not in engine code (REVIEW.md failure 1). decided by: default
- Level 1 (Alexandria) gets `ancient-world`, level 2 (Babylon) keeps `modern-world`, so the
  map goes from ancient to modern as the player advances. decided by: default
- `03-ancient.json` (the Ancient content level from #21) switches to `ancient-world`, as
  docs/content/eras.md already lists for Era 1. decided by: default
- Transition: the map fades in over 600 ms each time the level changes, and on first load. decided by: default
