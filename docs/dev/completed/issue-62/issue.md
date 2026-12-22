# #62 Drawn visuals for story beats

Labels: engine. Milestone: Game cards.

## Context

Milestone "Game cards": the cards are text heavy, so each place gets its story in short beats with drawn visuals, a hands-on explorable, and new question types. The user chose: story beats + visuals, interactive explorables, new question types; pictures drawn in code in the editorial atlas style (no photos); all five eras at once.

**The contract is `docs/game-cards.md`. Read it first.** Every engine and content session builds against it, in parallel. The explorables registry scaffold is on main: `src/engine/explorables/` (`types.ts`, `index.ts` with `getExplorable`, `Placeholder`).

## Goal

- The exact `Visual` type and its validation, as in the contract.
- `src/engine/visuals/Visual.tsx` that dispatches on `kind`, plus one component per kind:
  - **artifact**: seven styles (clay tablet with wedge-like texture, papyrus, scroll, codex page, letter, notebook, blackboard), each an SVG frame in the atlas style with the `title` and `lines` lettered inside (Fraunces; a hand-lettered feel for letter and notebook; chalk for blackboard).
  - **portrait**: an engraved medallion: a generic ink silhouette (not a likeness), an oval frame, and a name plate with name and years.
  - **formula**: Unicode maths set large in Fraunces with an optional caption.
  - **quote**: a pull-quote block with attribution.
  - **map-inset**: the place's dot on its own era's base map, zoomed in (reuse the map code; the inset receives the level's map id and the place's lat/lon).
  - **figure**: renders `getExplorable(widget)` in figure mode.
- Every visual has `role="img"` with the beat's `alt`, scales to the card width, and has a consistent frame size so beats don't jump.

## Acceptance criteria

- [ ] Component tests per kind (role, alt, key text present); validation rejects unknown kinds and missing fields.
- [ ] A screenshot sheet of all seven artifact styles, portrait, formula, quote, map-inset and a figure placeholder, at laptop and phone widths, in the PR.
- [ ] `npm run verify` passes.

## Out of scope

The carousel (#61), widgets, content.

## Dependencies

Blocked by: none
