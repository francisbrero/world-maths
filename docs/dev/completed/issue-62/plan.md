# Plan for #62: drawn visuals for story beats

Size: M (about 900 production lines, most of them drawing coordinates and CSS). Plan review skipped: background session, short plan (CLAUDE.md).

- `src/engine/types.ts`: the `Visual` type from docs/game-cards.md, and `ArtifactStyle`.
- `src/engine/visuals/validateVisual.ts`: `validateVisual(value, path, fail)`, which the level validator can call for each beat (#61 wires it). Rejects unknown kinds, styles and widgets, missing fields, and text too long to letter.
- `src/engine/visuals/Visual.tsx`: one 3:2 frame with `role="img"` and the beat's alt, dispatching on `kind` to `Artifact` (seven styles), `Portrait`, `Formula`, `Quote`, `MapInset` (the base map code from maps.ts) and `Figure` (`getExplorable` in figure mode).
- `src/engine/visuals/fit.ts`: SVG lettering doesn't wrap, so line widths are estimated and the type set as large as the box allows.
- `Visual.css` and material tokens in `src/index.css`; the map themes in `WorldMap.css` shared with the inset.
- A dev sheet (`visuals.html`, `src/dev/`) to check every kind in a browser, at the card's width.
- Tests: one per kind (role, alt, key text), validation (unknown kinds, missing fields, limits), the fitting maths.
- docs/game-cards.md: the component, its props and the text limits.

## Decisions

- One 3:2 frame (600 by 400 units) for every kind. decided by: default
- Text limits so lettering stays readable on a phone. decided by: default
- A dev-only sheet at /visuals.html. decided by: default
