# Plan: issue #89, four widget figures

Short plan (CLAUDE.md: keep plans short; under about 200 lines per widget, plan review skipped).

## Steps
1. **fraction-approx:** one helper places a chart label so its estimated width stays inside the drawing (shifted in from either edge); the highlight labels are dropped only when their fitted boxes would overlap the current one. Test the helper and the 355/113 case at maxDenominator 113.
2. **number-bases:** redraw the figure on a fixed 600 x 400 grid. Rows share the height; in each row the places (base-60 digit, Egyptian sign group, Roman place, decimal digit, bit) sit in right-aligned columns 96 units wide (narrower only when a row has more than four places), so each is a 44px tap target on a phone. Glyphs scale to the row height and column width. Export the layout and document the hotspot formula in docs/game-cards.md; test that the drawing follows it.
3. **signed-numbers:** the figure draws its example as an equation caption ("−3 × 2 = −6"), the same text as the interactive readout. Test the caption for each operation.
4. **sequence-grower partitions:** lay the dot diagrams out in shelves by their real size (largest part wide, number of parts tall) instead of a uniform (n + 1)-square grid; pick the shelf breaks that give the biggest dots. Test the dot size at n = 8 and that no diagram overlaps or leaves the picture.
5. Screenshots before and after at 1280x800 and 390x844 in the 3:2 frame (gallery and real card), npm run verify.

## Scope
Only the four widget folders, one docs/game-cards.md note. No change to content files, the registry or types.
