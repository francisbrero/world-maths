# #7 Horizontal history timeline to move between levels

Labels: engine

## Context

V1: a horizontal scroll shows the player moving through history and lets them go back to levels they have completed (storyline.md, Versions).

## Goal

- A horizontal timeline in `src/engine/` with one stop per level, in order, labelled with the level's title and period.
- It scrolls horizontally when the levels don't fit (touch, trackpad and mouse wheel).
- Completed levels and the current level can be selected and open that level's map. Locked levels show as locked.
- The current level is highlighted and scrolled into view.

## Acceptance criteria

- [ ] Component tests: selecting a completed level switches to it; a locked level can't be selected.
- [ ] Checked in the browser at laptop and phone widths; screenshot in the PR.
- [ ] `npm run verify` passes.

## Out of scope

Animated travel between eras beyond what #6 adds.

## Dependencies

Blocked by: #5


## Comments


