# Plan — issue #7: horizontal history timeline to move between levels

## Summary
A `Timeline` component in `src/engine/` renders one stop per level (title, period, state). Unlocked levels (every earlier level complete: the completed ones and the one in progress) are buttons that call `onSelect(index)`; locked ones are disabled and say "Locked". The level on screen is highlighted (`aria-current="step"`) and centred in the strip. App wires `onSelect` to the existing `moveToLevel`, so the choice persists through the existing progress save.

## Scope check
- Engine names no era or place: titles and periods come from the level files (REVIEW.md failure 1).
- The V0/V1 loop stays as is: Next level reuses the same handler (failure 2); progress still saved (failure 5).
- Out of scope: animated travel between eras (#6), base map per level (#6).

## Stories
The issue declares none. Story 1 (implicit, from the Goal): the player sees the eras in order, goes back to a completed one, and can't open a locked one.

## Reuse scan
- `isLevelComplete`, `isLevelUnlocked`, `moveToLevel` (src/engine/progress.ts) — reuse as is.
- `goNext` in App.tsx becomes `goTo(index)`; Next level calls `goTo(index + 1)`.

## Smallest change
CSS `overflow-x: auto` gives touch and trackpad scrolling; one wheel listener (non-passive) turns a vertical mouse wheel sideways only while the strip can move, so page scroll resumes at the ends. Scroll-into-view sets `scrollLeft` on the strip rather than `scrollIntoView`, so the page never jumps.

## Mirror sites
none — `git grep -n moveToLevel -- src` shows App.tsx as the only caller.

## Size estimate
Timeline.tsx ~90, Timeline.css ~120, App.tsx ~7 → ~220 prod lines, 3 files: M (CSS is most of it). Plan review skipped: under about 200 lines of logic, per CLAUDE.md.

## Phase 1
Files: src/engine/Timeline.tsx, src/engine/Timeline.css, src/engine/Timeline.test.tsx, src/App.tsx, src/App.test.tsx.
Tests: one stop per level in order with title, period and state; current highlighted; selecting a completed level calls onSelect(index); a locked level is disabled and calls nothing; current stop centred; vertical wheel scrolls sideways and lets go at the ends; App: back to a completed level, locked level stays locked, choice survives a reload.

## Decisions
Assumed defaults (change any):
- The timeline sits between the header and the level title, above the map.
- "Current level" is the level on screen. It is highlighted; when the player goes back to a completed level, the highlight moves there and the level in progress stays selectable.
- A locked stop still shows its title and period, dimmed, with "Locked" under it.
- Going back is remembered: a reload reopens the level the player picked (the existing saved `levelId`).
- Story pre-flight found no stories; the Goal bullets are treated as one implicit story rather than editing the issue.
