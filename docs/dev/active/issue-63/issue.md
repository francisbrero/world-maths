title:	Widgets: polygon-squeeze, fraction-approx, unit-circle, number-bases
state:	OPEN
author:	francisbrero
labels:	engine
comments:	0
assignees:	
projects:	
milestone:	Game cards
number:	63
--
## Context

Milestone "Game cards": the cards are text heavy, so each place gets its story in short beats with drawn visuals, a hands-on explorable, and new question types. The user chose: story beats + visuals, interactive explorables, new question types; pictures drawn in code in the editorial atlas style (no photos); all five eras at once.

**The contract is `docs/game-cards.md`. Read it first.** Every engine and content session builds against it, in parallel. The explorables registry scaffold is on main: `src/engine/explorables/` (`types.ts`, `index.ts` with `getExplorable`, `Placeholder`).

## Goal

Build these widgets from the catalogue in docs/game-cards.md: `polygon-squeeze`, `fraction-approx`, `unit-circle`, `number-bases`.

For each widget:
- A folder `src/engine/explorables/<kind>/` with the component (`ExplorableProps`), its CSS, a `validate(params)` that checks the catalogue params, and tests.
- Register it in `src/engine/explorables/index.ts` (one line each).
- **Interactive mode:** the hands-on toy described in the catalogue. Works with mouse, touch and keyboard (sliders are real range inputs or have arrow-key support; draggable things have a button alternative). Calls `onInteract` once, on the first real interaction. Live values are announced politely (`aria-live`) where they matter.
- **Figure mode:** a still, representative drawing with no controls, for story beats and tap questions; it must scale to its container.
- Drawn as SVG in the editorial atlas style (tokens from src/index.css: ink lines, paper fills, terracotta for the thing to notice, Fraunces labels). Short animations, off under reduced motion.
- Maths must be right: bounds, sequences, probabilities and constructions computed, not hard-coded guesses; unit tests check the numbers (e.g. polygon-squeeze at 96 sides gives 3 10/71 < π < 3 1/7 to the precision shown).

Add a dev-only gallery route or story file only if it's cheap; otherwise test in the card once #61 lands. Screenshots of each widget in both modes at 1280x800 and 390x844 go in the PR.

## Acceptance criteria

- [ ] Each widget: interactive and figure modes, validate(), registered, tests for the maths and the interaction.
- [ ] Keyboard and touch work; reduced motion respected.
- [ ] Screenshots in the PR.
- [ ] `npm run verify` passes.

## Out of scope

Content (which place uses which widget is decided by the content sessions), other widgets.

## Dependencies

Blocked by: none