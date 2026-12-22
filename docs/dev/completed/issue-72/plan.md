# Plan: issue #72, game cards for Era 4 (18th and 19th centuries)

## Summary
Rewrite the six places of `src/content/levels/04-18th-19th-centuries.json` to the game card format of docs/game-cards.md: 4 beats with a drawn visual each (history removed, key fact kept), one explorable, and 10 questions with at least 3 of the new types. Content only; no engine change.

## Per place
- Königsberg: map inset, graph-walk figure, formula, artifact (Euler's Latin title). Try it: graph-walk on the Königsberg backdrop. New types: fill (bridges, published), tap (the area with 5 bridges).
- Göttingen: constructible-polygons figure, notebook (Gauss's diary, first entry in Latin), formula, portrait. Try it: constructible-polygons. New types: tap (the polygon Gauss built first), fill (power-of-two, sum-100), order (Gauss's life).
- Kazan: map inset, angle-sum figure, formula, portrait. Try it: angle-sum, flat and hyperbolic. New types: tap (the triangle in Lobachevsky's geometry), estimate (year), fill (rector).
- Paris: formula (quadratic formula), symmetry-shuffle figure, portrait, quote (the margin note). Try it: symmetry-shuffle triangle. New types: fill (swaps, years-later), order (Galois's life).
- London: portrait, codex (title of the 1843 translation), turing-machine bernoulli-steps figure, quote (music). Try it: bernoulli-steps up to B8. New types: estimate (length), order (timeline), fill (age).
- Halle: portrait, formula (n ↔ 2n), diagonal-argument figure, quote. Try it: diagonal-argument with digits. New types: fill (pair-100), tap (the diagonal digit), order (Cantor's life).

## Checks
- npm run verify (validateLevel checks beats, visual limits, explorable params, question types and tap figures).
- In the browser (npm run dev, headless Chrome at 1280x800 and 390x844): every beat, every Try it, each tap with hotspots outlined; each new-type question answered right in the real card.
- Facts against docs/content/eras.md and its MacTutor sources.
