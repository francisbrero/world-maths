# Plan: issue #61, card flow: story beats, Try it step and step tabs

Short plan (CLAUDE.md: keep plans short; background session, plan review skipped).

## Summary
The card becomes three steps behind tabs (Story · Try it · Challenge). The story is a beat carousel
(one beat per screen, visual above text, Back/Next, swipe, arrow keys, dots, key fact on the last beat).
Try it renders the place's explorable through the registry with its title, prompt and a takeaway shown
after the first interaction or "Show me". The challenge step is unchanged. Types and validation gain
`Beat`, `Visual` (loose, #62 owns it), `Card.beats` and `Geography.explorable`; old `history` cards still load.

## Phase 1: types and validation
- `src/engine/types.ts`: `Visual` (loose), `Beat`, `Card.beats?`, `Card.history?`, `Explorable`, `Geography.explorable?`.
- `src/engine/validate.ts`: beats 2 to 4 (text at most 50 words, alt, visual object with a kind) or history;
  explorable kind from the catalogue, params object, title/prompt/takeaway; then the widget's own
  `validate(params)`, failing with file, place and kind.
- `src/content/levels/levels.test.ts`: the 2-or-3-paragraph rule applies to history cards only.
- Tests: `validate.test.ts` (beats accepted, bad beats rejected, unknown kind, bad params via a stub widget).

## Phase 2: the card flow
- `src/engine/card/`: `beats.ts` (history or beats to story beats), `StepTabs`, `StoryStep` (carousel),
  `TryItStep`, `BeatVisual` (stand-in until #62's `visuals/Visual.tsx`), with CSS on the design tokens.
- `src/engine/LocationCard.tsx` / `.css`: tab bar with the close button, steps, footer per step; the
  challenge block untouched apart from the removed back link (the tabs replace it). `mapId` prop for map insets.
- `src/App.tsx`: pass `mapId`. `App.test.tsx`: reach the challenge through its tab.
- Tests: beats by button, arrow key, swipe and dots; tabs by click and arrow keys; takeaway after
  interaction and after Show me; history-only card; done card opens on the story; existing challenge tests.

## Phase 3: docs and evidence
- `docs/content.md`: beats and explorable, link to docs/game-cards.md.
- Screenshots at 1280x800 and 390x844: a card with 3 beats and a placeholder explorable.

## Gates & tests
- Reused guards: every LocationCard and App test of the two tries, hint, rotation, current question and accomplished.
- Gate: `npm run verify`.
