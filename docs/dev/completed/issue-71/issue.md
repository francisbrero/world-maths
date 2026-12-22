# #71 Game cards content: Era 3 (Renaissance and early modern)

## Context

Milestone "Game cards": the cards are text heavy, so each place gets its story in short beats with drawn visuals, a hands-on explorable, and new question types. The user chose: story beats + visuals, interactive explorables, new question types; pictures drawn in code in the editorial atlas style (no photos); all five eras at once.

**The contract is `docs/game-cards.md`. Read it first.** Every engine and content session builds against it, in parallel. The explorables registry scaffold is on main: `src/engine/explorables/` (`types.ts`, `index.ts` with `getExplorable`, `Placeholder`).

## Goal

Rewrite every place in `src/content/levels/03-early-modern.json` to the game card format in docs/game-cards.md:

- **Story:** turn the history paragraphs into 2 to 4 beats of at most 50 words, each with a drawn visual and alt text, using at least two visual kinds per place (an artifact with the real inscription or title, a portrait medallion, a formula, a figure from a widget, a map inset). Then remove `history`. Keep `keyFact`.
- **Try it:** one explorable per place from the catalogue, with params, a short title, a one-sentence prompt and a one-sentence takeaway. The catalogue's "Suggested places" column is a starting point.
- **Challenge:** 10 questions per place, at least 3 not multiple choice and at least 2 different new types (order, estimate, fill, tap). Keep the id of any question that stays the same question; new questions get new ids.
- Facts stay true to docs/content/eras.md and its sources; work out every answer.

Check every place in the browser: each beat's visual, the explorable, and each new question type; screenshots of two places in the PR.

## Acceptance criteria

- [ ] Every place has beats, an explorable and 10 questions that follow the rules; `npm test` validates them.
- [ ] Every answer worked out in a PR comment.
- [ ] No engine changes (report any widget bug or missing param as a follow-up instead of patching it).
- [ ] `npm run verify` passes.

## Dependencies

Blocked by: #61, #62, #63, #64, #65, #66, #67, #68

