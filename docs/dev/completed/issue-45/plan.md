# Plan: issue #45, design tokens, fonts and base components

Short plan (CLAUDE.md: under ~200 lines of production code, plan review skipped).

## Phase 1
- `src/index.css`: replace the Vite starter styles with the issue's tokens, plus base styles (body
  Inter 18px/1.6, Fraunces headings, links, focus ring, ::selection, reduced motion). Light only.
- `src/main.tsx`: import `@fontsource-variable/fraunces` (opsz) and `@fontsource-variable/inter`.
- `src/engine/ui/`: Button (primary, secondary, ghost; sm, md, lg), Chip (tones), IconButton
  (required label), each with its CSS and a component test (role, label, disabled).
- `src/App.tsx` / `App.css`: Reset progress and Next level use Button; banner and overlay colours from tokens.
- `LocationCard.css`, `Timeline.css`, `WorldMap.css`: swap the removed starter variables for tokens, nothing else.
- `storyline.md`: decisions 11 (visual style) and 12 (card layout).

## Gates & tests
- Component tests for Button, Chip, IconButton.
- Headless Chrome at 1280x800 and 390x844: game, card, level complete, component sheet.
- `npm run verify`.
