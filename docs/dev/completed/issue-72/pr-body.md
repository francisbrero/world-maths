## Summary

Closes #72. The six places of Era 4 (Königsberg, Göttingen, Kazan, Paris, London, Halle) are now game cards. Each history is split into four short beats with drawn visuals, each place has a Try it explorable, and each has 10 questions, three or four of them fill, order, estimate or tap. Only `src/content/levels/04-18th-19th-centuries.json` changes; there is no engine change. The worked answers for all 60 questions are in a PR comment.

**What each place gets**

| Place | Visuals in the beats | Try it | New question types |
|---|---|---|---|
| Königsberg | map inset, the seven bridges as a graph, 5 + 3 + 3 + 3 = 14 = 2 × 7, the Latin title of Euler's paper | graph-walk on the Königsberg backdrop | fill ×2, tap |
| Göttingen | triangle, square and pentagon, the first entry of Gauss's diary in Latin, 17 = 2⁴ + 1, portrait | constructible-polygons up to 100 sides | tap, fill ×2, order |
| Kazan | map inset, triangles on flat paper and a hyperbolic disc, α + β + γ < 180°, portrait | angle-sum, flat and hyperbolic | tap, estimate, fill |
| Paris | the quadratic formula, the triangle's six symmetries, portrait, the margin note | symmetry-shuffle, triangle | fill ×2, order |
| London | portrait, the title page of the 1843 translation, the engine's store computing B₂ to B₈, the music quote | turing-machine, bernoulli-steps up to B₈ | estimate, order, fill |
| Halle | portrait, 1, 2, 3, … ↔ 2, 4, 6, …, the diagonal argument, "I see it, but I don't believe it!" | diagonal-argument, digits | fill, tap, order |

## Decisions I made (change any)

1. **Four beats per place, four visual kinds each.** Artifacts carry real wording, cut to the 32-character line limit: Euler's *Solutio problematis ad geometriam situs pertinentis*; the first entry of Gauss's diary, *Principia quibus innititur sectio circuli, ac divisibilitas eiusdem geometrica in septemdecim partes etc.*; and the 1843 title page, *Sketch of the Analytical Engine invented by Charles Babbage … by L. F. Menabrea, of Turin … with notes upon the Memoir by the Translator* (with "Esq." and "Officer of the Military Engineers" left out). Portraits are the engine's generic medallion, not likenesses.
2. **A question keeps its id when it asks the same thing with the same answer, even when its type changed.** Fill: `bridges`, `published`, `power-of-two`, `sum-100`, `rector`, `swaps`, `years-later`, `age` (London) and `pair-100`. Estimate: `year` (Kazan) and `length`.
3. **New questions:** `five-bridges`, `first-built`, `which-triangle` and `diagonal-place` (tap); `gauss-order`, `galois-order`, `lovelace-order` and `cantor-order` (order). Eight are dropped to stay at 10: `odd-count`, `sides`, `student`, `angle-sum` (Kazan), `polytechnique`, `met`, `opponent` and `birthplace`. Their facts stay in the beats, the tap questions or the order questions.
4. **London's Try it is the turing-machine widget's bernoulli-steps program, up to B₈.** That is the number Lovelace's Note G computes (B₇ in her numbering). The widget uses its own recurrence, so the card says the Notes broke the work into "steps like these" and never claims it is her program.
5. **Paris uses symmetry-shuffle on the triangle**, not roots of unity. Its six moves are the six orders of three corners, which ties to the `swaps` question (3 × 2 × 1 = 6).
6. **Halle dates the diagonal argument to 1891** and says it is "often told with decimals". The 1874 proof was a different argument, and the 1891 one used sequences of two symbols. The Try it asks the player to skip 0 and 9, because 0.1999… and 0.2 are the same number. The widget's own figure uses only 4 and 5.
7. **Kazan's tap figure adds the sphere** (271°) as a third choice beside flat paper (180°) and the hyperbolic disc (57°), so the player has to know which way the sum goes. The Try it keeps flat and hyperbolic.
8. **Tap hotspots are computed from each widget's drawing.** Graph-walk nodes use their own x and y. The four constructible polygons sit at 12.5, 37.5, 62.5 and 87.5% across and 46% down. The three angle-sum surfaces sit at 15.75, 50 and 84.25% across and 44% down. The diagonal cells come from the widget's cell size and its 3:2 viewBox. On the Königsberg tap figure the node names sit beside the dots, so the 44px rings don't cover them.
9. **The estimates ask "about":** Kazan's year accepts 1826 to 1832, and London's page count accepts 55 to 65.

## Evidence

Headless Chrome (playwright-core) against `npm run dev`, with progress set so Era 4 is open. At 1280x800 I checked every beat and every Try it of all six places, and at 390x844 every beat. I shot each tap question with its hotspots outlined at both sizes. In the real card, each tap was answered wrong then right, each fill and estimate right, and each order put right with Move up; every one read "Correct!". There were no console errors.

**Königsberg** (beats 1 to 4, Try it, tap question):

<img src="https://github.com/francisbrero/world-maths/blob/159d5317f78b2dd43d5d62fd6621053ed64dc6e0/docs/dev/completed/issue-72/evidence/konigsberg-laptop.png?raw=true" width="720">

**Halle** (beats 1 to 4, Try it, tap question):

<img src="https://github.com/francisbrero/world-maths/blob/159d5317f78b2dd43d5d62fd6621053ed64dc6e0/docs/dev/completed/issue-72/evidence/halle-laptop.png?raw=true" width="720">

**On a phone:** Königsberg beat 2 and its tap question, Halle beat 3 and its tap question:

<img src="https://github.com/francisbrero/world-maths/blob/159d5317f78b2dd43d5d62fd6621053ed64dc6e0/docs/dev/completed/issue-72/evidence/phone.png?raw=true" width="720">

- **Answers:** `hg:code-reviewer` (Codex, then in-model) re-solved every fill, order, estimate and tap question and found each key right, with one right spot per tap question.
- **Facts:** the beats and questions keep the facts of the fact-checked history paragraphs (#13). The new facts were checked against MacTutor (Lovelace's music sentence, Babbage's "grave mistake", Poisson's words, the Galois margin note, Lobachevsky and Cantor dates) and Wikipedia (Gauss's diary, Note G, Cantor's diagonal argument, Seven Bridges of Königsberg).
- **`npm run verify`:** pass, 865 tests, after rebasing on origin/main at ab8f1f0 (with #83 to #86).
- **Engine:** `git diff --stat origin/main...HEAD -- src/engine` is empty.

**Things to double-check:** four claims are not on the eras.md source pages.
1. The Latin of Gauss's first diary entry is from Wikipedia's *Gauss's diary*.
2. The 1843 title page wording is from Wikipedia's *Note G* and the published title.
3. The diagonal argument's 1891 date is from Wikipedia's *Cantor's diagonal argument*.
4. Euclid's Elements builds the regular triangle, square and hexagon (Book IV, propositions 2, 6 and 15).

Size: M, one JSON file, plus the state folder.

## Review

`hg:code-reviewer`, one round, MATERIAL_FINDINGS true. Fixed:
- The Halle takeaway showed after the first edit but said "your number differs from every number". It now says "a number built this way".
- The diagonal argument fails on 0 and 9 (0.1999… = 0.2). The Halle Try it now asks the player to skip them.
- Explanations handed other questions of the same place their answers. That covered three new ones and nine carried over: `first-built`, `gauss-order`, `galois-order`, `river`, `week-later`, Göttingen `year`, Kazan `year`, `first-in-print`, `special-case`, `ostrogradski`, `machine` and `rationals`. The leaking phrases are gone.
- The Königsberg prompt left out that a walk needs a starting area first.
- Kazan's year accepted nearby years under "In which year". It now asks "About when".
- Fill answers 14, 36 and 50 now also accept the words.

Kept, with reasons:
- `sides` → `first-built` and `angle-sum` → `which-triangle` get new ids. The tap questions ask something different, and saved progress ignores ids that no longer exist.

## Known limits and follow-ups (not blocking)

- No test enforces the card rules: an explorable per place, at least two visual kinds, and at least 3 non-choice questions of at least 2 new types. `levels.test.ts` is shared by the five era sessions, so this PR doesn't touch it. I checked the rules for Era 4 by script.
- The diagonal-argument Try it accepts 0 and 9 in the new number, though its figure avoids them. The widget could flag them.
- graph-walk draws node names close to the dots, so tap rings of 44px cover them unless `labelSide` moves them aside.
- constructible-polygons figures always print ✓/✗ captions, which rules out a tap question of the "which can't be built" kind.

## Rollback

Revert the merge commit. Saved progress keeps working: kept questions keep their ids, and ids that no longer exist are ignored.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
