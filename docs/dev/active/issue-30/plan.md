# Plan for #30: medieval-world and early-modern-world

Size: S. Plan review skipped (CLAUDE.md: under about 200 lines).

- `src/content/maps/medieval-world.json`, `early-modern-world.json`: region names as `{ name, lat, lon }`, like `ancient-world.json`.
- `src/engine/maps.ts`: register both ids on Natural Earth land (no borders), with two new themes, `medieval` and `early-modern`.
- `src/engine/WorldMap.css`: a look per theme, so each map is visibly different.
- Tests: WorldMap draws each historical map (theme, graticule, region names), every base map has its own theme and names, region names and pins placed from lat/lon on every map.
- Docs: `docs/content.md` Base maps table.
- No level file changes: no level on main names either map yet (the era 2 and 3 content sessions will).

## Decisions

- Same data as #6: Natural Earth 1:110m land (public domain) via world-atlas (ISC). No GPL data, no historical borders. decided by: issue
- Medieval look: vellum land in brown ink, no graticule, region names in red like manuscript rubrics. decided by: default
- Early modern look: an engraved sea chart, pale blue sea, cream land, slate ink, graticule. decided by: default
- Medieval names (c. 500 to 1450): Al-Andalus, Holy Roman Empire, Byzantium, Abbasid Caliphate, Khwarizm, Mongol Empire, Gurjara, Kerala, Song China, Mali Empire. decided by: default
- Early modern names (c. 1450 to 1700): Ottoman Empire, Safavid Persia, Mughal Empire, Ming China, Muscovy, New Spain, New France, Songhai Empire. No European country names: the era's six pins cover Western Europe at world scale. decided by: default
