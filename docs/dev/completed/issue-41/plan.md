# Plan for #41: region names cut off or hidden when the map zooms in

Size: S/M (about 120 production lines in 4 files, plus 2 new and 2 edited map data files). Plan review skipped: background session, short plan (CLAUDE.md).

- `src/engine/labels.ts`: `fitRegions` moves each region name the least it takes to sit inside the map, or hides it when its
  place is off the map, it is too big, or it would overlap a name listed before it. `layoutMap` puts the pin labels and the
  region names together: region names are soft boxes for the pin labels, and a name a dot or a pin's label covers or comes
  within 6 map units of is hidden.
- `src/engine/WorldMap.tsx`: measures each region name relative to its place, calls `layoutMap`, draws the shifted names.
- `src/engine/maps.ts` + `src/content/maps/modern-world.json` (new): `modern-world` gets names of today's countries.
- `src/content/maps/early-modern-world.json`: Scotland, England, Dutch Republic, France, Papal States (the names #42 lists).
- `src/content/maps/ancient-world.json`: Mesopotamia and Persia nudged clear of the Babylon pin.
- Tests: `fitRegions` and `layoutMap` units; WorldMap moves a cut name inside and hides an off-map one; every level
  shows at least two whole region names on a laptop (levels.test.ts).
- docs/content.md: how region names follow the frame, and the new test.

## Decisions

- Cut name: moved inside when its place is on the map, hidden when its place is off it. decided by: default (issue allows either)
- Eras 4 and 5 use `modern-world`, which had no names: it gets today's country names (storyline decision 4, "the modern era shows modern countries"). decided by: default
- Era 3: the five European names #42 lists are added here, since the acceptance needs two names on every level. #42 keeps Gurjara and moving Kerala, Al-Andalus and Byzantium onto land. decided by: default
- A region name needs 6 map units of room from dots and pin names, so it doesn't crowd a pin. decided by: default
- Two names that would overlap: the one listed first in the map file wins. decided by: default
