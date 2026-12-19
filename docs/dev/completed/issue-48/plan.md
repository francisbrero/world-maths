# Plan for #48: map look, pins and the level-complete moment

Size: M (about 330 production lines, 6 files). Plan review skipped: background session, short plan (CLAUDE.md).

- `src/engine/WorldMap.css`: frame the map as a panel (`--radius-lg`, `--shadow-panel`, a 1px `--color-line` ring in
  the shadow so the pins' percentages stay exact, `overflow: hidden`). Modern theme: soft grey-blue sea, paper land, fine
  borders. Era themes kept. Pins: ink dot, surface halo, accent ring; done: success dot with a check; hover, focus-visible
  and the open pin: scale 1.15 and a wider ring. Labels: Inter `--text-sm`, weight 500, paper halo (text-shadow).
  Phones: 12px labels, 14px dots.
- `src/engine/WorldMap.tsx`: `openId` prop marks the open pin (`data-open`); the done check is an SVG.
- `src/engine/LevelComplete.tsx` / `.css` (new): the panel. Stamp, eyebrow, "You've completed the <title> level",
  count of places, "Continue to <next>" or "You finished every level", and a quiet "Stay on this map" to close it.
  Stamp and ripple motion, off with reduced motion.
- `src/App.tsx` / `.css`: map and panel share one grid cell (`.app__stage`); dismissed state per level; remove the banner.
- `src/content/levels/levels.test.ts`: label and dot sizes in step with the CSS (14px/20px laptop, 12px/14px phone).
- Tests: LevelComplete unit tests; App tests use the panel and its Continue button, and a dismiss test; WorldMap open-pin test.

## Decisions

- Tokens from #45 (merged as #50), rebased on it; its Button replaces my own button styles. decided by: brief
- Every base map's paint moved into --map-* tokens in index.css (modern, ancient, medieval, early-modern). decided by: coordinator
- Panel heading "You've completed the <title> level" rather than the bare level title. decided by: default
- A "Stay on this map" button closes the panel until the player leaves the level. decided by: default
- On phones the panel takes the map's place. decided by: default
- Phone labels stay 12px, not `--text-sm`. decided by: default
- Ink stamp, not confetti. decided by: default
- The panel shows once the last card is closed, and the map under it is inert. decided by: code review round 1
