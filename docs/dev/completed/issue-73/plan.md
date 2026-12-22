# Plan: issue #73, game cards for Era 5 (20th century)

## Summary
Rewrite the six places of `src/content/levels/05-20th-century.json` (Madras, Vienna, Moscow, Cambridge, Tokyo, Princeton) to the game card format of docs/game-cards.md: 2 to 4 beats with drawn visuals in place of `history`, one explorable each, and 10 questions with at least 3 of the new types. Content only; no engine change.

## Steps
- Beats: split each history into 4 beats of at most 50 words, with at least 3 visual kinds per place (portrait, artifact with the real heading or inscription, formula, quote, widget figure, map inset). Keep `keyFact`.
- Explorables: sequence-grower (partitions), diagonal-argument, probability-sim (dice-sum), turing-machine (add-one), elliptic-curve, fermat-search.
- Questions: keep ids of questions that stay the same; turn some into fill or estimate; add one order question per place and a tap question at Tokyo; drop a trivia question to stay at 10.
- Check every place in the browser (laptop and phone), the tap hotspots against the drawn points, an independent blind re-solve and a fact check, then `npm run verify`.

## Size
M: one JSON file, about 480 lines changed, no code.
