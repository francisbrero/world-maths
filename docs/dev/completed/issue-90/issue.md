title:	Widget figures: complete-square, constructible-polygons, graph-walk, coordinate-plot
state:	OPEN
author:	francisbrero
labels:	engine
comments:	0
assignees:	
projects:	
milestone:	Polish
number:	90
--
## Context

Follow-ups from the Game cards content sessions (#70, #72) and #65.

## Goal

- **complete-square:** figure mode always colours the added corner in the accent, which gives away a tap question. Add an optional `accent: false` (or `highlight`) param to draw it plainly.
- **constructible-polygons:** the figure always prints ✓/✗ captions, ruling out a "which can't be built" tap question. Add an optional param to hide them.
- **graph-walk:** node names sit so close to their dots that 44px tap rings cover them unless `labelSide` moves them. Place names clear of a 44px ring by default.
- **coordinate-plot:** on a phone the figure is a square inside the 3:2 frame and tick labels render at about 9px. Use a wider window in figure mode so it fills the frame and labels stay at least 11px.

New params are optional, documented in each validate.ts and in docs/game-cards.md.

## Acceptance criteria

- [ ] Screenshots before and after at 1280x800 and 390x844.
- [ ] Tests for each new param and the label clearance.
- [ ] Existing content still validates and looks right.
- [ ] `npm run verify` passes.

## Dependencies

Blocked by: none