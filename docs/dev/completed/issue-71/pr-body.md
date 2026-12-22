## Summary

Closes #71. The six places of Era 3 (Bologna, Edinburgh, Leiden, Toulouse, Cambridge, Paris) are now game cards. Each history is split into four short beats with drawn visuals, each place has a Try it explorable, and each has 10 questions, three or four of them order, estimate, fill or tap. Only `src/content/levels/03-early-modern.json` changes; there is no engine change. The worked answers for all 60 questions are in a PR comment.

**What each place gets**

| Place | Visuals in the beats | Try it | New question types |
|---|---|---|---|
| Bologna | portrait of del Ferro, Ars Magna title page, (−3) × (−4) = +12, Bombelli's "plus of minus" rule | complete-square, x² + 6x = 16 | fill ×2, order, estimate |
| Edinburgh | portrait, the Descriptio title page, log rulers 2 × 3 = 6, log 1 = 0 · log 10 = 1 · log 100 = 2 | log-scale, 1 to 10 | fill ×2, estimate, order |
| Leiden | map inset, Discours de la Methode title page, circle x² + y² = 9, portrait | coordinate-plot, circle | tap, fill ×2 |
| Toulouse | Pascal's letter of 29 July 1654, problem-of-points chart, 32 + 32 ÷ 2 = 48, Fermat's margin note | probability-sim, first to 3 stopped at 2–1, 64 pistoles | fill ×3, tap |
| Cambridge | portrait, area under y = x², force ∝ 1 ÷ distance², Principia title page | coordinate-plot, area under y = x² | fill ×2, tap, order |
| Paris | portrait, Madhava–Leibniz partial sums, ∫ f(x) dx, Nova Methodus title in Acta Eruditorum | series-sum, 4 − 4/3 + 4/5 − … | fill ×2, estimate, order |

## Decisions I made (change any)

1. **Four beats per place, four visual kinds each.** Title pages and letters show real wording, cut to the 32-character line limit: Cardano's *Artis Magnae, sive de regulis algebraicis*, Napier's *Mirifici Logarithmorum Canonis Descriptio … Authore ac Inventore, Ioanne Nepero*, *Discours de la Methode … A Leyde, de l'Imprimerie de Ian Maire*, the Principia's *Autore Js. Newton, Matheseos Professore Lucasiano*, Leibniz's *Nova Methodus pro Maximis et Minimis, itemque Tangentibus*, and the opening of Pascal's letter to Fermat. Portraits are the engine's generic medallion, not likenesses.
2. **Paris gets series-sum, not a third coordinate-plot.** The catalogue suggests coordinate-plot for Leiden, Cambridge and Paris. Leiden and Cambridge keep it (a circle, then the area under y = x²), so Paris takes the Madhava–Leibniz series, which the catalogue also suggests for Paris. The beat and takeaway credit Madhava as well as Leibniz.
3. **Toulouse plays Pascal's own example.** His letter of 29 July 1654 has each player stake 32 pistoles on first to three points, stopped at 2–1: the leader gets 48 and the other 16. The Try it, a beat and `points-two-nil` (his 2–0 case: 56) use it.
4. **Kept question ids when the question is the same, even when its type changed.** Fill: `solve-cubic`, `minus-times-minus`, `log-1000`, `ten-to-the-seven`, `distance`, `name`, `points-share`, `total-seven`, `triple-distance`, `slope`, `paris/year` and `to-print`. Estimate: `thirty-years`.
5. **New questions:** `cubic-story`, `napier-years`, `newton-years` and `leibniz-years` (order); `log-eight` and `series-three` (estimate); `points-two-nil` (fill); `find-point`, `same-chance` and `slope-four` (tap). Ten questions are dropped to stay at 10: `where-written`, `divide`, `hobby`, `point`, `three-tosses`, `points-three`, `double-mass`, `lucasian`, `product-rule` and `why-paris`. Their facts stay in the beats or the order questions.
6. **The Bologna beat on signed numbers uses a formula, not the signed-numbers figure.** The figure draws the hop from −3 to 12 without the sum, so the formula reads more clearly.
7. **Tap hotspots are computed from each widget's drawing.** On coordinate-plot figures, (x, y) sits at 50 + 6x percent across and 50 − 9y percent down. On the two-dice chart, the bars for 3, 7, 9 and 11 sit at 22.9, 54.5, 70.3 and 86.1 percent across. The targets of each question are at least 12% of the width apart, so 44px spots on a phone don't overlap.
8. **Newton's dates are 1643–1727,** as in MacTutor's Quick Info (Gregorian; 1642 in the Julian calendar England then used).

## Evidence

Headless Chrome (playwright-core) against `npm run dev`, with progress set so Era 3 is open. For all six places, at 1280x800, I checked every beat, the Try it step before and after "Show me", and every non-choice question. Leiden, Toulouse and Cambridge were also checked at 390x844. There were no console errors.

**Toulouse** (beats 1 to 4, Try it after "Show me", tap and fill questions):

<img src="https://github.com/francisbrero/world-maths/blob/bbab896c49f8e7decbc2850de72b70cf7b6d16f4/docs/dev/completed/issue-71/evidence/toulouse-laptop.png?raw=true" width="720">

**Leiden** (beats 1 to 4, Try it after "Show me", tap and fill questions):

<img src="https://github.com/francisbrero/world-maths/blob/bbab896c49f8e7decbc2850de72b70cf7b6d16f4/docs/dev/completed/issue-71/evidence/leiden-laptop.png?raw=true" width="720">

**On a phone:** Toulouse beat 2 and its tap question, Leiden beat 3 and its tap question, Cambridge's tap and order questions:

<img src="https://github.com/francisbrero/world-maths/blob/bbab896c49f8e7decbc2850de72b70cf7b6d16f4/docs/dev/completed/issue-71/evidence/phone-taps.png?raw=true" width="720">

- **Tap hotspots:** measured in the browser, every hotspot's centre is at its intended percentage of the frame. Spots are 44px wide on a phone and 45 to 54px on a laptop.
- **Answers:** an independent agent re-solved all 60 questions from a sheet without answers and matched 60/60, with no second defensible answer.
- **Facts:** beats and questions keep the facts of the fact-checked history paragraphs (#35). The new facts were checked against sources: the Pascal quotes and the 32-pistole example against the English translation of his letter of 29 July 1654 (York, *Fermat and Pascal on probability*); Bombelli's rule, Fermat's margin note, Napier's 1617 *Rabdologiae* and the 1684 *Nova Methodus* title against the MacTutor pages in eras.md; the title-page wording against library catalogue records.
- **`npm run verify`:** pass, 865 tests, after rebasing on origin/main at d074b45 (with #83 and #84).
- **Engine:** `git diff --stat origin/main...HEAD -- src/engine` is empty.

**Things to double-check:** two claims are not on the eras.md MacTutor pages. (1) Leibniz found π/4 = 1 − 1/3 + 1/5 − … in Paris. MacTutor's Leibniz page says only that, on Huygens' advice, he read up on summing series and made discoveries of his own. MacTutor's Madhava page gives Madhava's series, and its pi history page calls the series "sometimes attributed to Leibniz". Secondary sources date Leibniz's find to Paris, 1673, so the card gives no year. (2) The Bologna takeaway says the cubic formula reduces x³ + mx = n to a quadratic. That is true of the formula (the standard derivation), but it is not a claim about how del Ferro worked.

Size: M, one JSON file (360 lines added, 130 removed), plus the state folder.

## Review

`hg:code-reviewer` (Codex) ran one round, MATERIAL_FINDINGS true. Fixed:
- Cambridge's beat figure shaded the area up to x = 3, where the curve leaves the plot. It now stops at 2.
- `triple-distance` took a fraction as text, so 2/18 would have been wrong. It now asks "divided by what number?" (9).
- The Cambridge takeaway now says "For y = x²", so it stays true after the a, b and c sliders move.
- The Paris takeaway is now one sentence.
- Paris beat 4 now names the 1713 Royal Society report, and Toulouse beat 2 the double-six problem, since questions ask about both.
- The Bologna takeaway reads as maths, not as del Ferro's method.

The remaining finding: `npm test` doesn't check the game-card rules (explorable present, two visual kinds, three non-choice questions of two new types). I checked them by script for all six places and left the test as a follow-up, as #84 did.

## Follow-ups (not blocking)

- **A test for the game-card content rules** in `levels.test.ts`, once all five era PRs have landed (same follow-up as #84).
- **signed-numbers figure:** a multiply example draws only the hop and the landing point, with no sum or caption, so on its own it doesn't say what was multiplied.

## Rollback

Revert the merge commit. Saved progress keeps working: kept questions keep their ids, and a saved id that no longer exists is simply never shown.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
