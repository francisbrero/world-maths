# Plan for #29: crowded pins

Size: M (about 270 production lines, 4 files). Plan review skipped: background session, short plan (CLAUDE.md).

- `src/engine/frame.ts` (new): `frameProjection(places)` zooms and centres the world projection on a level's
  places, with 15% clear on each side, at most 8x, never past the world map's edges. No places: the world.
- `src/engine/labels.ts` (new): `placeLabels(pins, width, height, dot, soft)` picks one of 8 spots per label
  (right, left, above, below, diagonals). Hard cost: covering another label, another dot or the map edge.
  Penalty: a label nearer another pin's dot than its own. Soft cost: covering a region name. Local search
  from 8 starts, keep the cheapest. `coveredBy` flags region names under a dot or a label.
- `src/engine/WorldMap.tsx`: draw shapes, region names and pins with the level's frame. After layout,
  measure the map width, label sizes, dot size and region-name boxes (getBBox), place labels in CSS px,
  re-place on resize (ResizeObserver). Hide covered region names.
- `src/engine/WorldMap.css`: the pin button is the dot, centred on the place; the label is absolute,
  on the right until placed. Under 600px: 0.75rem labels, 0.9rem dots.
- Tests: frame and placement unit tests; WorldMap round-trips pins through the frame, applies placement
  with a faked layout, hides a covered region name; a content test checks every level's labels fit at
  laptop and phone widths with estimated label widths.
- Docs: `docs/content.md` "Pins on the map".

## Decisions

- Automatic frame from the level's locations instead of a `view` field in the level file: works for every
  era with no content change, nothing for the content sessions to fill in. decided by: default
- Collision-avoiding label placement on top of the frame: zoom alone can't separate Göttingen and Halle
  (2 degrees apart) or Cambridge and Leiden on a phone. decided by: default
- Region names a pin or its label covers are hidden ("the pin wins"). decided by: default
- Smaller dots and labels under 600px wide. decided by: default
- Max zoom 8x (about 45 degrees of longitude), margin 15%. decided by: default
