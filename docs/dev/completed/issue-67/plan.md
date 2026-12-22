# Plan: issue #67, widgets diagonal-argument, turing-machine, elliptic-curve, fermat-search

Short plan (CLAUDE.md: keep plans short; background session, plan review skipped: each widget is a self-contained folder and the shared change is four registry lines).

## Summary
Four explorables from the docs/game-cards.md catalogue, each in its own folder under src/engine/explorables/ with a pure maths module, the component (interactive and figure modes), its CSS, `validate(params)` and tests. One line each in the registry.

## Steps
1. **Maths modules first, with tests.** `diagonal.ts` (rows, diagonal, flip), `machines.ts` (rule tables and a trace runner; the Bernoulli program as exact fractions), `curve.ts` (BigInt fractions, chord-and-tangent addition, rational point search, curve sampling), `powers.ts` (triples and near misses).
2. **Components.** SVG drawing shared by both modes; controls (Button, range inputs, steppers) only in interactive mode. `onInteract` once. `aria-live="polite"` status lines. CSS from the tokens; transitions only, so the global reduced-motion rule turns them off.
3. **validate()** per widget, checking the catalogue params and the optional ones each widget adds.
4. **Register** the four in `src/engine/explorables/index.ts`.
5. **Check in a browser** with a throwaway gallery page (not committed) at 1280x800 and 390x844, in a box as wide as the card panel. Screenshots in evidence/.
6. `npm run verify`, review, rebase on origin/main, PR.

## Scope check
- Engine only, no content. Widget text is generic maths, never a person or place (REVIEW.md failure 1).
- Only my four folders and four registry lines.

## Gates & tests
- Maths unit tests: flipped diagonal differs from every row; add-one gives n+1 for every input up to 8 bits; copy doubles the block; 2-state busy beaver halts after 6 steps with 4 ones; Bernoulli program gives B2..B12; elliptic addition matches known points and lands on the curve; rational point search finds known points; all Pythagorean triples up to the bound, no n>2 solution, and known near misses (6,8,9) and (9,10,12).
- Component tests: interaction calls onInteract once, keyboard works, figure mode has no controls, validate rejects bad params.
- Gate: npm run verify.
