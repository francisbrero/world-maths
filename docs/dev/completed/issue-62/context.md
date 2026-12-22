# Context for #62

## Decisions

- **One 3:2 frame for every kind** (drawings are 600 by 400 SVG units). 448 by 299 px in the laptop panel, 358 by 239 on a phone. #61's stand-in was 16:9; 3:2 gives the artifacts and the portrait room, and a 30-word beat still fits a 1280x800 panel without scrolling. decided by: default
- **Text limits** so lettering stays at 11 px or more on a phone: artifacts 1 to 5 lines, title and lines at most 32 characters; portrait name 40, years 24; formula 40, caption 100; quote 200, by 100; no line breaks or tabs. Documented in docs/game-cards.md. decided by: default
- **SVG lettering is fitted from an estimate** of each character's width (fit.ts), checked against Chrome's measured widths: the estimate is within -17% to +10% of the real width, and every box keeps a margin. decided by: default
- **Formula and quote are HTML** over the frame, sized in cqw (hundredths of the frame's width), so they wrap and still scale with the drawings. decided by: default
- **The map inset reuses maps.ts** (getBaseMap, the projection, the graticule) at 6 times the world view, centred on the place, and the map themes in WorldMap.css (selectors shared, no copied colours). decided by: default
- **Portrait is a generic profile bust** on a hatched ground in an oval, with laurel and a name plate; a long name goes on two lines. decided by: default
- **Hand-lettered** letter and notebook use Fraunces italic with the SOFT axis (`soft-italic.css`, loaded by Visual.tsx), each line tilted a little; chalk is an SVG grain filter. decided by: default
- **A dev-only sheet** at /visuals.html (src/dev/) shows every kind at the card's width, and ?longest the longest text allowed. Not a Vite build input. decided by: default
- **After #61 merged**: the loose `Visual` type and the loose visual check in validate.ts are replaced by the exact type and `validateVisual`; StoryStep draws `<Visual>` and the stand-in BeatVisual is removed; LocationCard passes the place's name for the inset label. decided by: coordinator message

### What changed and why

- src/engine/types.ts: the exact `Visual` type and `ArtifactStyle`.
- src/engine/visuals/validateVisual.ts: kinds, styles, widgets (and the widget's own params check), required fields, text limits.
- src/engine/visuals/Visual.tsx and one file per kind; fit.ts (lettering layout), random.ts (seeded texture, the same on every render).
- src/engine/visuals/Visual.css, src/index.css (material tokens), src/engine/WorldMap.css (theme selectors shared with the inset).
- src/engine/validate.ts, validate.test.ts: beats' visuals go through validateVisual.
- src/engine/card/StoryStep.tsx, LocationCard.tsx: draw `<Visual>`; BeatVisual.tsx/.css removed.
- docs/game-cards.md, docs/content.md: the component, limits and the dev sheet; the content.md example line split to fit the 32-character limit.
- visuals.html, src/dev/: the dev sheet.

## Review

hg:code-reviewer (Codex), one round, MATERIAL_FINDINGS true. All fixed:
- [high] figure test only checked the placeholder's mode → fixed: a stub widget shows it gets figure mode and the params; a second test checks the placeholder.
- [major] quote size ignored `by` → fixed: `by` counts toward the size; checked in the browser at 200 + 100 characters.
- [major] formula floor overrode the fit → fixed: floor 3.6cqw and `overflow-wrap: anywhere`; 40 digits fit on one line.
- [major] ?longest sheet below the limits → fixed: built from VISUAL_LIMITS.
- [major] no mutation evidence → fixed: see Test Evidence.
- [minor] unknown style, empty lines or unknown map id crashed → fixed: an empty frame, with tests.
- [minor] two-line name with years touched the plate rule → fixed: raised.
- [minor] line breaks accepted → fixed: rejected.

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Test Evidence

- validateVisual.test.ts: every kind accepted and stripped to its fields; unknown/missing kind, bad style, missing or empty lines, missing name/text, unknown widget, missing params, the widget's own params check, text limits, line breaks; errors go through the caller's `fail`.
- Visual.test.tsx: per kind, role img with the alt and the key text (each of the 7 styles, portrait incl. two-line name, formula, quote, map inset with land, dot and name, figure with params in figure mode, placeholder); same drawing on every render; empty frame for unchecked data.
- fit.test.ts: width and height limits, title shrinking alone, alignment, row order.
- Mutations, each caught: kind check removed (1 test), 5-line limit removed (1), height fit removed (1), aria-label removed (15), figure mode changed (2).
- npm run verify: pass, 363 tests, after rebasing on origin/main at a0b82c8 (#74).

## Story Evidence

- npx vite, playwright-core driving local Google Chrome headless, 1280x800 and 390x844 at 2x, reduced motion.
- /visuals.html and /visuals.html?longest: every visual 448x299 (laptop) and 358x239 (phone); a script compares each text element's box with its frame: none outside. Smallest text on a phone: 16 px or more on the artifacts at normal length, 11.3 px at the limits (notebook), map region names 9.5 px. No console errors.
- In the real card (Babylon, with three beats added to 01-ancient.json for the run only, not committed): the visual is the same size and at the same place on every beat at both widths; the map inset shows Babylon on the ancient map. evidence/card-*.png.
- evidence/sheet-{laptop,phone}.png, evidence/long-{laptop,phone}.png.

## Docs Impact

- docs/game-cards.md: the Visual component, its props, the text limits, the dev sheet.
- docs/content.md: points to the limits; example line split.
- storyline.md: N/A.

## Size

Measured: L by lines, about 850 lines of TS/TSX under src/engine/visuals (mostly drawing coordinates) and 560 of CSS; 270 lines of tests; 160 of dev sheet. source: numstat
