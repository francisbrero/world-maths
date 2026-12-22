## Summary

Closes #70. All five Medieval places now play as game cards: **Story**, **Try it**, **Challenge**. Only `src/content/levels/02-medieval.json` changes. There are no engine or test changes.

- **Story:** each place has 4 beats of at most 50 words, and each beat has a drawn visual and alt text. The `history` paragraphs are gone and `keyFact` stays. Each place uses 3 or 4 visual kinds:
  - portrait medallions of Brahmagupta, al-Khwarizmi, al-Tusi and Fibonacci
  - formulas: 7 − 7 = 0, 0 ÷ 0 = 0, al-jabr on x² = 40x − 4x², the sine rule and Madhava's √12 series
  - two codex pages: al-Khwarizmi's "a square and ten roots are equal to thirty-nine" in English, and the Latin opening of the Liber Abaci's first chapter
  - map insets of Maragheh and Sangamagrama
  - a quote from G. G. Joseph on Madhava
  - widget figures: a debt taken from zero on the number line, the completed square for x² + 10x = 39, sine as a half-chord, the slow Madhava–Leibniz sums, 1202 as MCCII, and the Fibonacci squares
- **Try it:** each place has one explorable from the catalogue's suggestions:
  - Bhillamala: `signed-numbers`
  - Baghdad: `complete-square` for x² + 10x = 39
  - Maragheh: `unit-circle` with its table
  - Sangamagrama: `series-sum` with `madhava-pi`
  - Pisa: `sequence-grower` with `fibonacci`
- **Challenge:** each place has 10 questions, 3 or 4 of them not multiple choice, using at least 2 of the new types. Across the level there are 11 fill, 6 order, 1 estimate and 1 tap question. Every answer is worked out in a comment on this PR.

## Decisions I made

- **Question ids.** A question that asks the same thing in a new format keeps its id: `times-zero`, `two-debts`, `year`, `ten-roots`, `rule-use`, `two-terms`, `correction`, `factorial`, `after-13`, `spider` and `sum-six`.
  - Dropped, as the weakest or as repeats: `debt-times-fortune`, `two-one`, `square`, `half-hypotenuse`, `before`, `europe` and `name`.
  - New: `debt-line`, `rule-steps`, `area-nine`, `half-degrees`, the two `timeline` questions (Maragheh and Sangamagrama) and `life-order`.
- **The tap question asks for "the piece whose area is 9" when x = 3.** It doesn't ask for "the piece added to both sides", because the complete-square figure paints the 5 by 5 corner in the accent colour and would give that answer away.
- **Madhava's 11 decimal places.** The card says 21 terms of the √12 series give 3.14159265359, "the value Madhava gave", which is how MacTutor puts it. Cut to 11 places that takes 21 terms. Rounded, it takes 22, which is the count in the widget's docs.
- **The Baghdad codex is in English and the Pisa codex is in Latin.** The Pisa codex marks with "…" the words it leaves out. Both alts say what the page shows.
- **Portrait years** are MacTutor's. Brahmagupta's are hedged as "c. 598 to c. 670", as in the earlier card.
- **Fill answers accept other spellings of the right answer**, for example `2 / 3` and `4/6`, `x = 3`, `day 5` and `0.05` for 1/20.

## Evidence

- **Real card, every place:** `npm run dev` with playwright-core driving local Chrome, at 1280×800 and at 390×844 as a touch phone. I opened every beat, every Try it and every new-type question.
  - All 18 fill, order, estimate and tap questions were answered in the browser and showed "Correct!".
  - Every `accept` spelling was typed in and also showed "Correct!".
- **Tap hotspots:** each centre was computed from the complete-square layout, at (32.3, 22.3), (54.7, 22.3), (32.3, 55.9) and (54.7, 55.9). In the browser each one sits within 0.3 px of its drawn piece's centre. On a phone each button is 57 px across.
- **Facts:** an independent agent fact-checked every beat, visual, alt text and takeaway against eras.md and the five MacTutor pages, and blind-solved every non-choice question. All 17 answers it solved matched, and every fix it raised is in.
- **Screenshots, phone:**
  - Baghdad: [beat 1](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/baghdad-beat1.png), [beat 2, codex](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/baghdad-beat2.png), [beat 3, figure](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/baghdad-beat3.png), [beat 4](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/baghdad-beat4.png), [Try it](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/baghdad-tryit.png), [order question](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/baghdad-q-rule-steps.png), [tap question answered](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/baghdad-answered-area-nine.png)
  - Sangamagrama: [beat 1, map](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/sangamagrama-beat1.png), [beat 2, figure](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/sangamagrama-beat2.png), [beat 3, formula](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/sangamagrama-beat3.png), [beat 4, quote](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/sangamagrama-beat4.png), [Try it](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/sangamagrama-tryit.png), [order question](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/sangamagrama-q-timeline.png), [fill question answered](https://github.com/francisbrero/world-maths/blob/d53ae03e0b0c49f4d57edcae9f8fea1dd53b40ff/docs/dev/completed/issue-70/evidence/sangamagrama-answered-correction.png)
- **No engine changes:** `git diff --stat origin/main...HEAD -- src/engine` is empty.
- **Checks:** `npm run verify` passes after a rebase on origin/main at d53ae03: 65 test files, 865 tests and the build. No CI is configured.

**Review:** one round of hg:code-reviewer (external codex) and the fact check. Both are fixed in 506ec6e: the fraction spellings, the fill prompts, the area-nine hint, the timeline items and the sine wording, now "half the chord under twice the angle". One thing is not changed: `npm test` doesn't yet count the per-place rules (an explorable, 2 or more visual kinds, 3 or more non-choice questions, 2 or more new types). I checked them by hand. Adding that test is a follow-up, because the other eras are being converted in parallel.

**Things to double-check:** the 21 or 22 term count above, and "c. 598" for Brahmagupta.

Size: M. One content file, +237 −93 lines, plus the state folder.

## Rollback

Revert the merge commit. The level file is self-contained. Saved progress keeps working: kept ids are the same questions, and removed ids are no longer asked.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
