## Summary

Closes #92. Superscripts and subscripts in drawn visuals now come out in the lettering's own font, and artifact lettering is fitted to widths the browser measures instead of an estimate.

- Fraunces' web subsets have ¹ ² ³ but not ⁿ, ⁴ or x₀, so "xⁿ + yⁿ ≠ zⁿ" mixed in a fallback font. Every Unicode superscript and subscript is now drawn from its base character, smaller and raised or lowered: `<tspan dy>` in SVG lettering, a span in HTML (formula, caption, quote).
- Artifact lettering measures each row with `getComputedTextLength` after render and again when web fonts finish loading, then sets the type to fit. Where the browser can't measure (jsdom), the old estimate is used.

**What changes**

- `src/engine/visuals/scripts.ts` (new): `scriptRuns(text)` splits text into baseline, raised and lowered runs, each written as base characters (⁰–⁹ ⁺ ⁻ ⁼ ⁽ ⁾ ⁱ ⁿ, ¹ ² ³, the subscript block, and modifier letters such as ᵐ ˣ).
- `src/engine/visuals/Scripted.tsx` (new): `ScriptedText` for HTML and `ScriptedTspans` for SVG.
- `fit.ts`: `letter()` takes an optional `measure`. The estimate counts scripts at their smaller size.
- `Artifact.tsx`: `Lettering` measures rows and the artifact re-fits when a width changes by more than 1%. The blackboard underline uses the measured width too.
- `Formula.tsx`, `Quote.tsx`, `Visual.css`: scripts in formula text, captions and quotes.
- Dev sheet: the Princeton and Tokyo formulas, and `/visuals.html?capitals` (a 32-character all-capitals title and line in every style). `docs/game-cards.md` notes both.

## Decisions I made (change any)

1. **Draw scripts from base characters rather than bundle a font subset.** No new font file, and it works the same in Fraunces and in Inter (captions).
2. **Redraw every superscript, ² included**, though Fraunces has ¹ ² ³, so y² and aⁿ match. Subscripts and superscript letters (ᵐ, ˣ) get the same treatment.
3. **Size 0.68 em, raised 0.4 em, lowered 0.16 em.**
4. **Visuals only.** Beat text, question prompts and explanations also contain ⁿ and 10⁷ and still use the fallback font. That is outside this issue (see follow-ups).
5. **The measured length is divided by the computed font-size, not the size just set.** The reduced-motion rule in `index.css` gives every element a 0.01ms transition, so right after a render the text can still be drawn at its old size. Without this, the type shrank on every pass in the browser. Re-fits are capped at 6 per artifact text as a safety stop. In practice fitting settles in one or two.
6. **A title and a line with the same text share one measured width, the wider.**
7. **Portrait plates and map-inset labels keep their own estimates.** The issue is about artifact lettering.

## Evidence

Headless Chrome (playwright-core with local Google Chrome) against `npm run dev`, at 1280x800 and 390x844, 2x, reduced motion.

**Princeton's formula** (before: the ⁿ comes from a fallback font, larger and lighter than the ²-style digits):

| | Before | After |
|---|---|---|
| Laptop | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/princeton-laptop-before.png?raw=true" width="300"> | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/princeton-laptop-after.png?raw=true" width="300"> |
| Phone | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/princeton-phone-before.png?raw=true" width="240"> | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/princeton-phone-after.png?raw=true" width="240"> |

**Tokyo's formula** (before: Fraunces' own ² next to fallback ⁿ; the caption's ⁿ in Inter is a fallback too):

| | Before | After |
|---|---|---|
| Laptop | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/tokyo-laptop-before.png?raw=true" width="300"> | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/tokyo-laptop-after.png?raw=true" width="300"> |
| Phone | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/tokyo-phone-before.png?raw=true" width="240"> | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/tokyo-phone-after.png?raw=true" width="240"> |

**A 32-character all-capitals title and line** (`/visuals.html?capitals`). Before, the estimate ran about 6% wide for this line, so it was set smaller than its box. Now it fills the box: the line is 415.6 of the blackboard's 416 units and 355.5 of the tablet's 356.

| | Before | After |
|---|---|---|
| Blackboard, laptop | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/capitals-blackboard-laptop-before.png?raw=true" width="300"> | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/capitals-blackboard-laptop-after.png?raw=true" width="300"> |
| Blackboard, phone | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/capitals-blackboard-phone-before.png?raw=true" width="240"> | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/capitals-blackboard-phone-after.png?raw=true" width="240"> |
| Notebook, phone | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/capitals-notebook-phone-before.png?raw=true" width="240"> | <img src="https://github.com/francisbrero/world-maths/blob/c92b95e511242de11e19289a10a676b378ebba9c/docs/dev/completed/issue-92/evidence/capitals-notebook-phone-after.png?raw=true" width="240"> |

**In the card:** Princeton on a laptop and Tokyo on a phone: `evidence/card-laptop-princeton-after.png`, `evidence/card-phone-tokyo-after.png`.

- **Tests for the superscript parsing and the fit** -> pass. `scripts.test.ts` covers plain text, exponents in one run (n−1), ² and ⁿ alike, subscripts, modifier letters and a subscript followed by a superscript. `Visual.test.tsx` checks the formula and caption spans, the artifact tspans (size, `dy`, back to the baseline), fitting to measured widths (also while a transition holds an old size), and the estimate fallback. `fit.test.ts` covers `letter()` with measured widths and the script-aware estimate. Mutation checks: ignoring `measure` fails 2 tests, a `dy` that doesn't return to the baseline fails 1, and dividing by the row's size instead of the computed size fails the transition test.
- **Before/after screenshots at laptop and phone widths** -> above. A script checked every text element on `/visuals.html`, `?longest` and `?capitals` at both widths: nothing falls outside its frame. No console errors.
- **`npm run verify` passes** -> pass, 905 tests, after rebasing on origin/main at 63fab13 (#100).
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.
- Not checked in Safari or WebKit: the cached Playwright WebKit doesn't match the installed playwright-core. The tspans use `dy` rather than `baseline-shift`, which every engine supports.

## Review

`hg:code-reviewer` (Codex) ran one round with MATERIAL_FINDINGS true. Fixed: superscript modifier letters are mapped, a script inside the uppercase quote attribution keeps its case, and the overlapping formula assertions were trimmed. The screenshot finding is answered by `evidence/` and the tables above.

## Follow-ups (not blocking)

- Beat text, question prompts and explanations (Paris `d(xⁿ) = nxⁿ⁻¹ dx`, Edinburgh `10⁷`, Princeton's prompts) still show ⁿ and ⁷ in a fallback font. `ScriptedText` could be used there.
- Portrait plates and map-inset labels are still sized from estimates.

## Rollback

Revert the merge commit. Visuals go back to the estimate and the fallback glyphs. Saved progress isn't touched.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
