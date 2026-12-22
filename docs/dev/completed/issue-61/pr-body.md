## Summary

Closes #61. The location card now has three steps behind tabs at the top: **Story · Try it · Challenge**. The story is a carousel with one beat per screen: the visual sits above the text, and you move with Back/Next, a swipe, the arrow keys or the dots. The key fact shows on the last beat. Try it shows the place's explorable from the registry, with its title and prompt. Its takeaway appears after the first interaction or after "Show me". The challenge is unchanged: two tries, hint, rotation, current question and accomplished all work as before. Every card opens on the story, done ones too.

Old `history` cards still load. Each paragraph shows as a beat with no visual, so the game looks right before the content sessions write beats.

**What changes**

- `src/engine/types.ts`, `validate.ts`: adds `Beat`, a loose `Visual` (#62 owns its exact shape), `Card.beats`, `Explorable` and `Geography.explorable`, as in docs/game-cards.md.
  - Validation: 2 to 4 beats, each with at most 50 words, an `alt` and a visual with a `kind`. A card without beats must have `history`. An explorable needs a catalogue `kind`, a `params` object, a title, a prompt and a takeaway.
  - Then the widget's own `validate(params)` runs. Errors name the file, the place and the kind, for example `01-ancient.json: geographies[3].explorable.params are wrong for polygon-squeeze at "syracuse": …`.
- `src/engine/card/` (new):
  - `StepTabs`: an ARIA tablist with one tab in the Tab order. Left/Right wrap, and Home/End work.
  - `StoryStep` and `StoryNav`: the carousel and its footer.
  - `TryItStep`.
  - `beats.ts`: turns history into beats.
  - `BeatVisual`: a plain stand-in until #62's `visuals/Visual.tsx` exists.
- `src/engine/LocationCard.tsx` / `.css`: a top bar with the tabs and the close button, and a footer for each step. The challenge block is untouched apart from the "Back to the story" link, which the Story tab replaces. A new optional `mapId` prop, filled by `App`, reaches the beat visual for #62's map inset.
- `docs/content.md`: beats, the older history format, the explorable, the new error, and the example in the new format (checked against `validateLevel`). `storyline.md`: decision 12 (card layout) now describes the three steps.
- `levels.test.ts`: the 2-or-3-paragraph rule now applies only to history cards.

## Screenshots

Headless Chrome, at 1280x800 and at 390x844 (a touch phone). For these shots only, Syracuse was given 3 beats (portrait, figure and formula visuals) and a `polygon-squeeze` explorable, which still draws the placeholder. **This PR ships no content.** The visuals are the plain stand-in that #62 replaces.

| Step | Laptop | Phone |
|---|---|---|
| Story, beat 1 | ![laptop-1-story-beat-1](https://github.com/francisbrero/world-maths/blob/b21eb2735c2e06b8b518c2b932d208c4c3e5b099/docs/dev/completed/issue-61/evidence/laptop-1-story-beat-1.png?raw=true) | ![phone-1-story-beat-1](https://github.com/francisbrero/world-maths/blob/b21eb2735c2e06b8b518c2b932d208c4c3e5b099/docs/dev/completed/issue-61/evidence/phone-1-story-beat-1.png?raw=true) |
| Story, beat 2 | ![laptop-2-story-beat-2](https://github.com/francisbrero/world-maths/blob/b21eb2735c2e06b8b518c2b932d208c4c3e5b099/docs/dev/completed/issue-61/evidence/laptop-2-story-beat-2.png?raw=true) | ![phone-2-story-beat-2](https://github.com/francisbrero/world-maths/blob/b21eb2735c2e06b8b518c2b932d208c4c3e5b099/docs/dev/completed/issue-61/evidence/phone-2-story-beat-2.png?raw=true) |
| Story, beat 3 with the key fact | ![laptop-3-story-beat-3](https://github.com/francisbrero/world-maths/blob/b21eb2735c2e06b8b518c2b932d208c4c3e5b099/docs/dev/completed/issue-61/evidence/laptop-3-story-beat-3.png?raw=true) | ![phone-3-story-beat-3](https://github.com/francisbrero/world-maths/blob/b21eb2735c2e06b8b518c2b932d208c4c3e5b099/docs/dev/completed/issue-61/evidence/phone-3-story-beat-3.png?raw=true) |
| Try it | ![laptop-4-try-it](https://github.com/francisbrero/world-maths/blob/b21eb2735c2e06b8b518c2b932d208c4c3e5b099/docs/dev/completed/issue-61/evidence/laptop-4-try-it.png?raw=true) | ![phone-4-try-it](https://github.com/francisbrero/world-maths/blob/b21eb2735c2e06b8b518c2b932d208c4c3e5b099/docs/dev/completed/issue-61/evidence/phone-4-try-it.png?raw=true) |
| Try it, takeaway shown | ![laptop-5-try-it-takeaway](https://github.com/francisbrero/world-maths/blob/b21eb2735c2e06b8b518c2b932d208c4c3e5b099/docs/dev/completed/issue-61/evidence/laptop-5-try-it-takeaway.png?raw=true) | ![phone-5-try-it-takeaway](https://github.com/francisbrero/world-maths/blob/b21eb2735c2e06b8b518c2b932d208c4c3e5b099/docs/dev/completed/issue-61/evidence/phone-5-try-it-takeaway.png?raw=true) |
| Challenge | ![laptop-6-challenge](https://github.com/francisbrero/world-maths/blob/b21eb2735c2e06b8b518c2b932d208c4c3e5b099/docs/dev/completed/issue-61/evidence/laptop-6-challenge.png?raw=true) | ![phone-6-challenge](https://github.com/francisbrero/world-maths/blob/b21eb2735c2e06b8b518c2b932d208c4c3e5b099/docs/dev/completed/issue-61/evidence/phone-6-challenge.png?raw=true) |

An unchanged history-only card (Babylon) on its last beat, with no Try it tab:

![phone-7-history-card-last-beat](https://github.com/francisbrero/world-maths/blob/b21eb2735c2e06b8b518c2b932d208c4c3e5b099/docs/dev/completed/issue-61/evidence/phone-7-history-card-last-beat.png?raw=true)

## Decisions I made (change any)

1. **`Card.beats` is optional in the TS type.** The contract writes it as required. A card needs `beats` or the older `history`, and beats win when both are given. A required field would break every `Card` literal in the other sessions' tests, and old files must keep loading.
2. **The visual stand-in lives in `src/engine/card/BeatVisual.tsx`**, not `visuals/Visual.tsx`, so this PR and #62 don't both add the same file. #62 swaps one import in `card/StoryStep.tsx`. The stand-in receives `place: { mapId, lat, lon }` for the map inset.
3. **The tabs sit in a bar at the top with the close button**, numbered 1 to 3. A place without an explorable shows only Story · Challenge. The old "Back to the story" link is gone because the Story tab does that job.
4. **The tabs use automatic activation:** an arrow key selects and focuses the next tab. A tab click keeps focus on the tab. A footer button moves focus to the top of the new step, because the pressed button is gone.
5. **Story footer:** the dots (buttons that jump to a beat) sit above Back and Next. On the last beat Next reads "Try it", or "Take the challenge" / "See the challenge" when there's no explorable. On the first beat Back is dimmed with `aria-disabled` rather than `disabled`, so keyboard focus never drops out of the card.
6. **Arrow keys** turn beats anywhere in the card while the story shows, except on the tabs, in form fields or with a modifier held (Alt+Left is the browser's Back). They stop at the first and last beat.
7. **Swipe:** a swipe must cover at least 40px sideways and 1.5 times its vertical travel. It turns beats only and never leaves the story.
8. **The takeaway stays shown** once revealed, for as long as the card is open. "Show me" moves focus to it. The beat you were on is kept when you come back to the story. Only the active step is mounted, so a widget's own state resets when you leave Try it.
9. **On phones the bottom sheet keeps one height (90dvh)** for every step and beat. Before, it grew and shrank as you moved between beats and tabs.
10. **Narrow screens:** the tabs drop their numbers when they have under 300px of room, for example in the 360px side panel on a 720 to 900px screen. Back drops its word when the footer is under 340px. Its accessible name stays "Back".
11. **Beat text over 50 words fails `npm test`.** That is the contract's limit, so content sessions find out early.

## Evidence

- **Beats move by button, arrow key, swipe and dots** → pass. These tests are in `LocationCard.test.tsx`, "LocationCard story, Try it and tabs". In real Chrome, ArrowLeft/Right went 3 → 2 → 3 at both sizes. On the phone, a CDP touch swipe right then left went 3 → 2 → 3.
- **Tabs switch steps** → pass, by click, arrows, Home/End and wrapping. Only the selected tab is in the Tab order.
- **The takeaway appears after interaction** → pass, with a stub widget that calls `onInteract`, and also via "Show me".
- **An old history-only card still works** → pass (Babylon in the browser, plus a LocationCard test).
- **A bad explorable param fails validation** → pass (`validate.test.ts`, using a stub widget whose `validate` rejects).
- **Existing behaviour** → pass. Every two-tries, hint, rotation, current-question, accomplished and focus test still passes. They now reach the challenge through its tab.
- **No overflow:** no button overflows the card at 320, 360, 390, 720 and 1024px. The tabs never touch each other or Close at 320 to 1280px (measured in Chrome).
- **`npm run verify`** → pass, 329 tests, on origin/main at 8067d28.
- **The new tests catch breakage.** Each of these mutations made a test fail:
  - arrow keys ignored;
  - swipe ignored;
  - `onInteract` not revealing the takeaway;
  - the widget's `validate` result ignored;
  - tab arrows not selecting;
  - history beats dropped after the first.
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: L. About 790 production lines, about 350 of them CSS, plus about 310 test lines.

## Review

One round with `hg:code-reviewer` (Codex), MATERIAL_FINDINGS false.

- **Fixed:** with focus on Back, ArrowLeft to the first beat disabled the focused button, and arrow keys stopped working. Back now uses `aria-disabled`, with a test.
- **Fixed:** in the 360px side panel the tabs could touch Close. A container query now sizes them, measured in Chrome.
- **Fixed:** the errors for an unknown kind and for non-object params now name the place and the kind.
- **Fixed:** the End key is tested properly, modifier+arrow is left to the browser, and a card with both beats and history is covered.
- **Answered:** screenshots and the mutation evidence are above.

## Notes for the parallel sessions

- **#62:** replace the `BeatVisual` import in `src/engine/card/StoryStep.tsx` with `visuals/Visual`, fill the `visual` function in `validate.ts`, and delete `card/BeatVisual.*`. Visuals get `place` for the map inset.
- **#68:** the challenge block of `LocationCard.tsx` is unchanged, so your dispatch drops in where the options are.
- **Widgets (#63 to #67):** Try it renders `getExplorable(kind).component` with `mode="interactive"` and `onInteract`. The step adds no frame around the widget.

## Rollback

Revert the merge commit. Saved progress is not touched.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
