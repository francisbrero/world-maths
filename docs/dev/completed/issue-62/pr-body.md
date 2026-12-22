## Summary

Closes #62. Every story beat now gets a picture drawn in code. `<Visual>` draws each kind in the contract: seven artifact styles (clay tablet, papyrus, scroll, codex page, letter, notebook, blackboard), an engraved portrait medallion, a formula, a pull quote, a map inset on the era's own base map, and a widget figure. All of them share one 3:2 frame, so beats don't jump. Each frame is one image named by the beat's `alt`. #61's card flow now draws these in place of its stand-in, and the level validator checks every beat's visual exactly.

**What changes**

- `src/engine/types.ts`: the exact `Visual` type (replacing #61's loose one) and `ArtifactStyle`.
- `src/engine/visuals/`: `Visual.tsx` dispatches on `kind`, with one file per kind. `validateVisual` checks kinds, styles, widgets (and each widget's own params check), required fields and text limits. `fit.ts` sets SVG lettering as large as its box allows. `random.ts` gives each artifact a seeded texture, so it looks the same on every render.
- `src/engine/validate.ts`: a beat's `visual` goes through `validateVisual`.
- `src/engine/card/StoryStep.tsx`: draws `<Visual>`. `BeatVisual.tsx/.css` are removed. `LocationCard.tsx` passes the place's name, which the map inset prints beside the dot.
- `src/engine/WorldMap.css`: the inset shares the base maps' theme rules (selectors only, no copied colours). `src/index.css`: tokens for the artifacts' materials (clay, papyrus, vellum, wood, slate, chalk).
- `docs/game-cards.md`: the component, its props, the text limits and the dev sheet. `docs/content.md`: points to the limits, and its example scroll line is split in two to fit them.
- `visuals.html` and `src/dev/`: a dev-only sheet of every kind at the card's width. It is not a build input.

## Decisions I made (change any)

1. **3:2 frame for every kind.** It is 448x299 px in the laptop panel and 358x239 on a phone. #61's stand-in was 16:9. 3:2 gives the tablet, codex and portrait room, and a 30-word beat still fits the 1280x800 panel without scrolling.
2. **Text limits, so lettering stays readable on a phone.** An artifact has 1 to 5 lines, with the title and each line at most 32 characters. A portrait name is at most 40 characters (two lines when long) and its years at most 24. A formula is at most 40, a caption 100, a quote 200 and a `by` 100. Line breaks and tabs are rejected, because SVG text never wraps, so authors write each line as it should break. At these limits the smallest artifact text on a phone is 11.3px.
3. **Hand-lettered styles use Fraunces italic with soft terminals** (the fontsource `soft-italic` file, loaded only where visuals are drawn), with each line tilted slightly. Blackboard chalk is an SVG grain filter. Papyrus, scroll and codex titles are in red, as in Egyptian papyri and manuscripts.
4. **The portrait is a generic profile bust**, facing left as on a medal. It is not anyone's likeness.
5. **The map inset is 6 times the world view, centred on the place.** It shows the era's region names that fit clear of the dot, a compass rose and a double rule. It reuses `maps.ts`.
6. **Data that skipped validation draws an empty frame**, never a crash. That covers an unknown kind or style, no lines, an unknown map id, and a map inset with no place.
7. **A dev sheet at `/visuals.html`** (`?longest` for the limits). I used it for the screenshots, and the content sessions can preview with it.

## Evidence

Headless Chrome (playwright-core with local Google Chrome) against `npm run dev`, at 1280x800 and 390x844, 2x, reduced motion.

**In the card.** For this run only, Babylon had three beats added to `01-ancient.json` (not committed). The visual has the same size and position on every beat:

| | Laptop 1280x800 | Phone 390x844 |
|---|---|---|
| Beat 1, tablet | <img src="https://github.com/francisbrero/world-maths/blob/0abab7e4b1ad0c42989e96b5f1478a0fc6d8b711/docs/dev/completed/issue-62/evidence/card-laptop-beat1.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/0abab7e4b1ad0c42989e96b5f1478a0fc6d8b711/docs/dev/completed/issue-62/evidence/card-phone-beat1.png?raw=true" width="180"> |
| Beat 2, map inset | <img src="https://github.com/francisbrero/world-maths/blob/0abab7e4b1ad0c42989e96b5f1478a0fc6d8b711/docs/dev/completed/issue-62/evidence/card-laptop-beat2.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/0abab7e4b1ad0c42989e96b5f1478a0fc6d8b711/docs/dev/completed/issue-62/evidence/card-phone-beat2.png?raw=true" width="180"> |
| Beat 3, formula | <img src="https://github.com/francisbrero/world-maths/blob/0abab7e4b1ad0c42989e96b5f1478a0fc6d8b711/docs/dev/completed/issue-62/evidence/card-laptop-beat3.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/0abab7e4b1ad0c42989e96b5f1478a0fc6d8b711/docs/dev/completed/issue-62/evidence/card-phone-beat3.png?raw=true" width="180"> |

**The sheet: the 7 artifact styles, portrait, formula, quote, a map inset per era and a figure placeholder.** Visuals are drawn at the card's width (448px laptop, 358px phone):

| Laptop | Phone |
|---|---|
| <img src="https://github.com/francisbrero/world-maths/blob/0abab7e4b1ad0c42989e96b5f1478a0fc6d8b711/docs/dev/completed/issue-62/evidence/sheet-laptop.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/0abab7e4b1ad0c42989e96b5f1478a0fc6d8b711/docs/dev/completed/issue-62/evidence/sheet-phone.png?raw=true" width="160"> |

The same sheet at the longest text allowed: `evidence/long-laptop.png`, `evidence/long-phone.png`.

- **Component tests per kind (role, alt, key text); validation rejects unknown kinds and missing fields** -> pass. `Visual.test.tsx` covers each of the 7 styles, the portrait (including a two-line name), formula, quote, the map inset (land, dot, name), the figure (a stub widget gets figure mode and its params) and the placeholder. `validateVisual.test.ts` covers unknown or missing kind, style and widget, missing fields, params, limits and line breaks. `fit.test.ts` covers the lettering layout. Each new check failed when I broke the code it guards: kind check, line limit, height fit, `aria-label` and figure mode.
- **Screenshot sheet at laptop and phone widths** -> above. A script compared every text element with its frame on both sheets: nothing falls outside. There were no console errors.
- **`npm run verify` passes** -> pass, 363 tests, after rebasing on origin/main at a0b82c8 (#74).
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

The dev sheet's sample text is checked: YBC 7289 (1;24,51,10 = 1.41421296…), Rhind problem 50 (64 setat), Archimedes' bounds from 96-gons, al-Khwarizmi's x² + 10x = 39 with x = 3, Pascal to Fermat in 1654, Gauss's diary entry of 10 July 1796, 3² + 4² = 5², Noether 1882–1935, and Hardy's "maker of patterns".

Size: L by line count. About 850 lines of TS/TSX in `src/engine/visuals/` (mostly drawing coordinates) and 560 of CSS, 270 of tests, 160 of dev sheet.

## Review

`hg:code-reviewer` (Codex) ran one round, MATERIAL_FINDINGS true, and I fixed every finding. The figure test now checks mode and params. The quote size counts the attribution. The formula wraps instead of clipping. The `?longest` sheet is built from the real limits. Mutation checks are recorded. Unchecked data no longer crashes. The two-line plate is spaced. Line breaks are rejected.

## Known limits and follow-ups (not blocking)

- Lettering is sized from an estimate of character widths. In Chrome it is within -17% to +10% of the measured width, and the boxes keep margins. A string of only wide capitals at the 32-character limit can come close to an artifact's edge.
- A map inset's region names on a phone are 9.5px, a little under the world map's 10px.
- Figures show the placeholder until the widget PRs (#63 to #67) land. Each widget then appears in beats with no change here.

## Rollback

Revert the merge commit. #61's stand-in visual comes back with it. Saved progress isn't touched.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
