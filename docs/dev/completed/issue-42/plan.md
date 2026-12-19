# Plan for #42: region names on land, and readable on phones

Size: S (about 20 production lines in 4 files, 8 lines of map data). Plan review skipped: background session, short plan (CLAUDE.md).

- `src/engine/WorldMap.css`, `src/index.css`: region names drawn at `--map-region-size` (10 CSS px) times `--map-unit`
  (map units per CSS pixel), so the SVG's scaling is undone.
- `src/engine/WorldMap.tsx`: set `--map-unit` on resize, then measure each name's box at the new size (scaled from the size
  it was drawn at, as Chrome may not have applied it yet).
- `src/engine/labels.ts`: the room a region name needs round pins in CSS px, not map units.
- `src/content/maps/medieval-world.json`: Gurjara back above Bhillamala; Al-Andalus, Byzantium, Kerala (and the Abbasid
  Caliphate, also in the sea) onto land.
- Tests: every region name's place on land; the medieval laptop map shows the four names; room round pins the same CSS px at any
  scale; WorldMap sets `--map-unit` and lays names out at their CSS size.
- docs/content.md: fixed size, the land check, `mustShow`.

## Decisions

- One size for phone and laptop: 10 CSS px (laptop names were about 9.3 px). decided by: default
- Room round pins: 4 CSS px (was 6 map units, about 5.6 px on a laptop and 2 px on a phone). decided by: default
- Abbasid Caliphate moves too: its place was in the Red Sea and the acceptance says no name in the sea. decided by: default
- Kerala, Gurjara, Al-Andalus and Byzantium: as near their region as the pins leave room on land (context.md). decided by: default
