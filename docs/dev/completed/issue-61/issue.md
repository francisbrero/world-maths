# #61 Card flow: story beats, Try it step and step tabs

Labels: engine. Milestone: Game cards.

## Context

Milestone "Game cards": the cards are text heavy, so each place gets its story in short beats with drawn visuals, a hands-on explorable, and new question types. The user chose: story beats + visuals, interactive explorables, new question types; pictures drawn in code in the editorial atlas style (no photos); all five eras at once.

**The contract is `docs/game-cards.md`. Read it first.** Every engine and content session builds against it, in parallel. The explorables registry scaffold is on main: `src/engine/explorables/` (`types.ts`, `index.ts` with `getExplorable`, `Placeholder`).

## Goal

- Types and validation (`src/engine/types.ts`, `validate.ts`) for `Card.beats`, `Beat`, `Explorable` and `Geography.explorable` exactly as in the contract. `Visual` may be typed loosely here (`{ kind: string } & Record<string, unknown>`) if #62 hasn't landed; #62 owns its exact shape. Old `history` cards still load and show as beats without visuals.
- The card becomes three steps with tabs at the top (Story · Try it · Challenge); a done card opens on the story; tabs are keyboard-operable (`tablist`).
- **Story:** a beat carousel: one beat per screen, the visual above the text, Next/Back, swipe on touch, left/right arrow keys, dots. The key fact shows on the last beat. The last beat's button goes to Try it (or straight to Challenge when there's no explorable). Render each beat's visual through `src/engine/visuals/Visual.tsx` if it exists on main; otherwise a simple stand-in that #62 replaces.
- **Try it:** renders the place's explorable through `getExplorable(kind)` in interactive mode, with its title and prompt; the takeaway appears after `onInteract` or a "Show me" button; then "Take the challenge".
- Level validation also runs each explorable's `validate(params)` and reports the file, place and kind on error.
- Keep everything the card does today (two tries, hint, rotation, current question, accomplished, focus handling, side panel and bottom sheet).
- Update docs/content.md for beats and explorable (link to docs/game-cards.md).

## Acceptance criteria

- [ ] Tests: beats navigate by button, arrow key and swipe; tabs switch steps; takeaway appears after interaction; an old history-only card still works; a level with a bad explorable param fails validation.
- [ ] Screenshots of a card with 3 beats and a placeholder explorable at 1280x800 and 390x844.
- [ ] `npm run verify` passes.

## Out of scope

Drawing the visuals (#62), building widgets, new question types (#68), content.

## Dependencies

Blocked by: none
