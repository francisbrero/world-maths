# Plan for #96: map labels on phones, England on Era 3, narrow screens

Size: M (about 180 production lines in 4 engine files, 40 lines of map data). Plan review skipped: background session, short plan (CLAUDE.md).

- `src/engine/maps.ts`, `src/engine/labels.ts`, `src/engine/WorldMap.tsx`: a region name can list `alternatives` in its map
  file; after the pin names are placed, each name takes the first of its places that is whole and clear, else it is hidden.
- `src/content/maps/`: alternatives where the phones need room (Scythia, Persia, China on the ancient map; France on the
  early modern map), England, Scotland and the Dutch Republic moved on Era 3, Spain added so Era 3's phones show two names.
- `src/content/levels/levels.test.ts`: a 360x780 screen (328px map); at least two region names on every screen; every
  alternative on land. Pin name widths from a measured table of Inter's letter widths instead of 0.6em a letter, which
  found no clean layout for Era 1 and Era 4 at 328px while the browser had one.
- Pin names at 328px: slide steps above and below the dot, a graded cost for a name nearer another dot, and a full search
  when two names have to move together (Göttingen and London on Era 4).
- WorldMap lays out again when the web font finishes loading (names measured in the fallback font made the layout vary).
- docs/content.md: alternatives, the three screens, the width table.

## Decisions

- Alternative places in the map files rather than a smaller phone size: names stay 10 CSS px. decided by: default (issue's first option)
- Spain added to the early modern map: no existing name has room on Era 3's phone map besides France. decided by: default
- Dutch Republic at 53.1 N, 7.1 E: the best spot inside the Republic; the name is wider than its land at the laptop zoom. decided by: default
