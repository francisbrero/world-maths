# Plan: issue #63, four widgets

Short plan (CLAUDE.md: keep plans short; background session, plan review skipped).

## Summary
Build `polygon-squeeze`, `fraction-approx`, `unit-circle` and `number-bases` from the docs/game-cards.md catalogue, each in its own folder under src/engine/explorables/, with an interactive and a figure mode, a validate(params), tests, and one registry line each.

## Steps
1. Per widget: `maths.ts` (pure, tested numbers), `validate.ts`, the component and its CSS, `index.ts` (the definition), tests for maths, validate and interaction.
2. Register the four in src/engine/explorables/index.ts.
3. A dev-only gallery page (`src/engine/explorables/gallery/index.html`, not in the build) that draws every registered widget in both modes at card width, for checking and screenshots.
4. npm run verify; screenshots at 1280x800 and 390x844 in headless Chrome.

## Scope check
- Engine only, inside src/engine/explorables/<kind>/ plus one line each in index.ts. No content, no card changes (#61 owns the Try it step).
- Engine code names no place or person: Archimedes' 96-gon and Aryabhata's radius stay in content params.

## Gates & tests
- Maths: polygon bounds at 96 sides inside 3 10/71 and 3 1/7, trig bounds equal to the doubling recurrence from the hexagon (no π used); best fractions and record setters for π and √2; sine table values; Roman, Egyptian, base 60 and binary conversions.
- Interaction: slider/buttons change the readout, onInteract fires once, figure mode has no controls.
- Gate: npm run verify.
