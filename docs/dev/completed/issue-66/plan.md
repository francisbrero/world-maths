# Plan: issue #66, widgets angle-sum, constructible-polygons, symmetry-shuffle

Short plan (CLAUDE.md: keep plans short; background session, plan review skipped).

## Summary
Three explorables from the docs/game-cards.md catalogue, each in its own folder under `src/engine/explorables/`, each with an interactive and a figure mode, a `validate(params)`, tests, and one line in the registry.

## Steps
1. **Maths first, as pure modules with tests.**
   - angle-sum: angles of a triangle on flat paper (vectors), on the Poincaré disc (Möbius map that moves a corner to the centre, where geodesics are straight) and on a sphere (tangent vectors, orthographic view). Sums checked against 180°, the hyperbolic equilateral formula cot(α/2) = √3 cosh R and the octant triangle (270°).
   - constructible-polygons: factorise n; constructible exactly when n is 2^k times distinct Fermat primes. Checked against the totient test (φ(n) a power of 2) up to 1000 and the known list up to 100.
   - symmetry-shuffle: the dihedral group of the triangle (6) and square (8) acting on corners, and the moves ζ → ζ^k (k a unit mod n) on the roots of xⁿ = 1. Closure, identity and inverses checked.
2. **Components:** SVG in the atlas style; drag with pointer events plus arrow keys on focused corners; real range input with −/+ buttons; move buttons. `onInteract` once. Debounced polite live region.
3. **Figure mode:** a still drawing in one SVG with a viewBox, scaling to its container.
4. **Register** three lines in `src/engine/explorables/index.ts`.
5. **Evidence:** a local, uncommitted gallery page rendered in headless Chrome at 1280x800 and 390x844, both modes.

## Scope check
- Only `src/engine/explorables/{angle-sum,constructible-polygons,symmetry-shuffle}/` and three lines in the registry. No content, no card changes (#61), no shared types.
- No era, place or person named in engine code (REVIEW.md 1).

## Gates & tests
- Unit tests for each maths module; component tests for validate, modes, keyboard and onInteract.
- Gate: npm run verify.
