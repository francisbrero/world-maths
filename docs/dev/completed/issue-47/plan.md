# Plan: issue #47, header and timeline

Short plan (CLAUDE.md: under ~200 lines of logic, plan review skipped). Also closes #44.

## Summary
Replace the Vite-starter header (giant title, loud Reset button) with a compact top bar and a
level heading with a progress bar, and slim the timeline down, with edge cues on a phone.

## Phase 1
- `src/engine/Header.tsx` + `Header.css`: `Header` (title, "N of M places", a menu IconButton
  holding Reset progress, which asks for confirmation) and `LevelHeading` (title, period, progress bar).
- `src/engine/Timeline.tsx` / `Timeline.css`: thin track, small dots, success check, lock icon
  instead of "Locked"; edge cues (fade + arrow) at whichever edge has more stops (#44); an arrow
  scrolls by one stop.
- `src/App.tsx`: use Header and LevelHeading; `App.css`: drop the header and reset styles.

## Gates & tests
- Header: progress text (singular/plural), menu opens, reset asks first, Cancel keeps progress, confirm resets, Escape closes.
- LevelHeading: progress bar values.
- Timeline: existing tests kept; lock icon instead of "Locked"; which cues show at start, middle, end; arrow scrolls one stop.
- App: Reset progress tests go through the menu and confirmation.
- Gate: `npm run verify`; screenshots at 1280x800 and 390x844.
