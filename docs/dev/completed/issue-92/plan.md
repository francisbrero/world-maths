# Plan: issue #92, superscripts in formulas and measured lettering

## Summary
Draw Unicode superscripts and subscripts from their base characters in the lettering's own font, and fit artifact lettering to widths the browser measures. Engine only (src/engine/visuals), no content change.

## Steps
- `scripts.ts`: split text into runs on the baseline, raised and lowered (⁰–⁹ ⁺ ⁻ ⁼ ⁽ ⁾ ⁱ ⁿ, the Latin-1 ¹ ² ³, and the subscript block), each written as its base character.
- `Scripted.tsx`: spans for HTML text (formula, caption, quote), tspans with `dy` for SVG lettering.
- `fit.ts`: `letter()` takes an optional `measure`; the estimate counts scripts at their smaller size.
- `Artifact.tsx`: `Lettering` measures each row with `getComputedTextLength` after render and after web fonts load; the artifact re-fits when a width differs by more than 1%.
- Dev sheet: Princeton and Tokyo formulas, and `?capitals` (a 32-character all-capitals title and line in every style).
- Tests for the parsing, the tspans, the fit with measured widths and the estimate fallback; before/after screenshots at 1280x800 and 390x844.

## Size
S/M: about 430 lines, a third of them tests.
