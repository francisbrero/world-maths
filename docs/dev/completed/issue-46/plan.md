# Plan: issue #46, location card as a side panel: story, then challenge

Short plan (CLAUDE.md: keep plans short; background session, plan review skipped).

## Summary
Rebuild `LocationCard` as a panel fixed to the right of the screen (a bottom sheet under 720px) with two
steps: the story (eyebrow, title, date and level chips, paragraphs, optional key fact, "Take the challenge")
and the challenge (back link, prompt, large answer tiles, the existing two-tries flow). Add the optional
`keyFact` card field. The answer logic (two tries, hint, rotation, current question, accomplished) is unchanged.

## Phase 1: content type
- `src/engine/types.ts`: `Card.keyFact?: string`.
- `src/engine/validate.ts`: optional, non-empty, at most 160 characters.
- `docs/content.md`: document `keyFact`.
- Tests: `validate.test.ts` accepts a key fact, rejects an empty one and one of 161 characters.

## Phase 2: the panel
- `src/engine/LocationCard.tsx` / `.css`: steps, panel and sheet layout, tiles, feedback styles, focus in on
  open and back to the opener on close, Escape closes, reduced motion. Written against #45's token names;
  #45's Button, Chip and IconButton replace local classes once #45 is on main.
- `src/App.tsx` / `App.css`: drop the full-screen overlay; pass the level title; on wide screens make room
  for the panel so the map stays usable beside it.
- Tests: LocationCard (story first, key fact after the first paragraph, Take the challenge shows the
  question, back to the story, Escape closes, focus moves into the panel, explanation after the right
  answer); existing card tests go through the challenge step; App (focus returns to the pin after Close and
  Escape; existing loop tests go through the challenge step).

## Gates & tests
- Reused guards: every existing LocationCard and App test (two tries, hint, rotation, current question,
  accomplished), updated only to click "Take the challenge" first.
- Removed tests: none.
- Gate: `npm run verify`. Screenshots in headless Chrome at 1280x800 and 390x844.
- Docs: docs/content.md (keyFact). storyline.md: #45 records the card layout decision.
