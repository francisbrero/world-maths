# Issue #92 context

## Decisions

- Branch `fix/issue-92-formula-lettering`, state folder `issue-92`. decided by: coordinator brief
- Scripts are drawn from base characters (the issue's first option), not a bundled font subset: no new font file, and the same code serves Fraunces and Inter (captions). decided by: default
- Every superscript is redrawn, the Latin-1 ¹ ² ³ included, although Fraunces has those glyphs, so x² and aⁿ match. decided by: default
- Subscripts (x₀, B₂) and superscript modifier letters (ᵐ, ˣ) are handled the same way. decided by: default (modifier letters after code review)
- Script size 0.68 em, raised 0.4 em, lowered 0.16 em. decided by: default, checked in screenshots
- Applied to artifacts, formula text and caption, and quotes (text and attribution). Beat text, question prompts and explanations are not visuals and keep the font fallback: follow-up. decided by: default (issue scope is visuals)
- Artifact lettering re-fits when a measured width differs from the one in use by more than 1%, at most 6 times per artifact text; re-measured when web fonts finish loading. decided by: default
- The measured length is divided by the computed font-size, not the row's size: the reduced-motion rule in index.css gives every element a 0.01ms transition, so right after a render the text can still be drawn at its old size. Found in the browser: without it the type shrank on every pass until the cap. decided by: default
- A title and a line with the same text share one measured width, the wider. decided by: default
- Portrait plates and map-inset labels keep their own estimates (not artifact lettering). decided by: default
- Dev sheet: Princeton and Tokyo formulas added to the samples; `?capitals` shows a 32-character all-capitals title and line in every style. decided by: default

## Code Review

### Round 1 (hg:code-reviewer, external codex)
1. [high] screenshots not in the branch -> they are in evidence/ and the PR body.
2. [major] superscript letters like ᵐ ˣ not mapped -> added the Latin modifier letters, with a test.
3. [major] overlapping formula assertions -> the old test keeps only the text check; the new test covers the script spans.
4. [major] a script inside the uppercase quote attribution would become a capital -> `.visual__script` has `text-transform: none`.

## Story Evidence

- playwright-core with local Chrome against `npm run dev`, 1280x800 and 390x844 at 2x, reduced motion.
- Before/after: Princeton and Tokyo formulas (dev sheet and in the card), and the `?capitals` sheet in all 7 styles. evidence/.
- Overflow check over `/visuals.html`, `?longest` and `?capitals` at both widths: no text outside its frame. In `?capitals` every title and line is within its box, e.g. blackboard 415.6 of 416 units, tablet 355.5 of 356.
- No console errors in the card for Princeton and Tokyo.
- Mutation checks: ignoring `measure` in `letter()` fails 2 tests; a `dy` that doesn't return to the baseline fails the tspan test; dividing by the row size instead of the computed size fails the transition test.
- WebKit not checked: the cached Playwright WebKit doesn't match the installed playwright-core.

## Verification

npm run verify passes after rebase on origin/main.
