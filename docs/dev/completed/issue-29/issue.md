# #29 Crowded pins: labels overlap on the Ancient level

Labels: engine. Milestone: V1: Levels and the timeline.

## Context

Found while building #6. On the Ancient level, the Alexandria, Babylon and Thebes pins and labels overlap one another and cover region names on the ancient map. The modern map has the same problem whenever locations are close together.

## Goal

Make every pin and label on a level readable. Options, cheapest first; pick in the plan:

- a per-level view: the level file names a bounding box or centre and zoom, and the map frames it (the Ancient level would frame the Mediterranean to China);
- label placement that avoids collisions (offset or leader lines);
- labels shown on hover or focus only when pins are close.

## Acceptance criteria

- [ ] No two labels overlap on the Ancient level at laptop (1280x800) and phone (390x844) widths; screenshots in the PR.
- [ ] Pins stay keyboard-reachable buttons.
- [ ] If the level file gains a view field, it's validated and documented in docs/content.md.
- [ ] `npm run verify` passes.

## Out of scope

Zoom and pan controls for the player.

## Dependencies

Blocked by: none


Comments: none.
