# Plan: issue #64, four explorable widgets

Short plan (CLAUDE.md: keep plans short; background session, plan review skipped: each widget is self-contained in its own folder).

## Summary
Build `graph-walk`, `sequence-grower`, `series-sum` and `signed-numbers` against docs/game-cards.md, each in `src/engine/explorables/<kind>/` with a pure maths module, `validate(params)`, an SVG component with interactive and figure modes, CSS on the design tokens, and tests. One registry line each in `index.ts`.

## Steps
1. Maths modules, computed not hard-coded: graph degrees, connectivity, Euler-walk test and walk state; Fibonacci tiling, Pascal rows, integer partitions, exact Bernoulli numbers (BigInt fractions), primes; partial sums of four series; signed arithmetic and Brahmagupta-style wording.
2. `validate(params)` per widget: the catalogue params plus caps that keep the drawing readable.
3. Components: SVG in the editorial atlas style, interactive controls with mouse, touch and keyboard, `onInteract` once, polite live readouts; figure mode is the SVG alone, scaled to its container.
4. Register the four widgets; note coordinate conventions and the optional params in docs/game-cards.md.
5. Tests for the maths and the interaction; `npm run verify`.
6. Screenshots of each widget in both modes at 1280x800 and 390x844 from a throwaway, uncommitted gallery page (the card from #61 is not on main yet).

## Scope check
- Only my four folders, four registry lines and a short docs note. No change to LocationCard, types.ts or validate.ts (#61 and #68 own them).
- Engine text names no era, place or person: the Königsberg backdrop is a contract key; labels come from params.

## Gates & tests
- Gate: npm run verify.
