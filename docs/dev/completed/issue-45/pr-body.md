## Summary

Closes #45. **Complete for this slice.** The Vite starter look is gone. The game now uses the editorial atlas tokens from the issue: warm paper, deep ink, one terracotta accent, Fraunces headings and Inter body text, both served from the bundle. `src/engine/ui/` has the shared `Button`, `Chip` and `IconButton` that #46, #47 and #48 build on.

**What changes**

- `src/index.css`: every token in the issue's table, under the exact names, plus base styles. Body text is Inter at `--text-lg` with line-height 1.6, headings are Fraunces, and there are styles for links, one accent focus ring, `::selection` and reduced motion. Light theme only. The starter's purple, `color-scheme: light dark`, its dark-mode block and the unused variables are removed.
- `src/main.tsx` and `package.json`: `@fontsource-variable/fraunces` (with its optical-size axis) and `@fontsource-variable/inter`. The build puts their woff2 files in `dist/assets`, with no font CDN.
- `src/engine/ui/` (new): `Button` (primary, secondary, ghost; sm, md, lg; `type="button"` by default), `Chip` (neutral, accent, success, danger) and `IconButton` (needs a `label`, which becomes its accessible name and tooltip, and hides its icon from screen readers). Plain React and CSS, each with a component test. `import { Button, Chip, IconButton } from './engine/ui'`.
- `src/App.tsx` / `App.css`: Reset progress is a small ghost `Button`, and Next level is a secondary `Button` on the level-complete banner. The banner and overlay colours now come from tokens.
- `LocationCard.css`, `Timeline.css`, `WorldMap.css`: the removed starter variables are swapped for tokens, line for line. Nothing else changes, so #46 to #48 can rebase easily.
- `storyline.md`: decision 11 (visual style: editorial atlas) and decision 12 (card layout: story, then challenge).

## Tokens beyond the issue's table

- `--color-accent-strong` #964B2D: used for accent-coloured text, links and the primary button's hover. **The accent #B4532A is 4.43:1 on paper, just under 4.5:1**, so it is fine for fills, pins and the focus ring but not for small text on paper.
- `--color-on-accent` (= surface): text on accent and success fills.
- `--color-scrim` (ink at 45%): the backdrop behind an open card.

## Contrast

| Text | on paper #F6F1E7 | on surface #FFFDF8 |
|---|---|---|
| ink #1F2A37 | **12.91:1** | **14.30:1** |
| ink-muted #4B5563 | **6.71:1** | **7.43:1** |
| accent-strong #964B2D (links) | 5.58:1 | 6.18:1 |
| accent #B4532A | 4.43:1 (not used for text on paper) | 4.91:1 |

Primary button text (surface on accent) is 4.91:1. Chip text is always ink: 11.7:1 or more on every tint.

## Decisions I made (change any)

1. **The era base-map palettes stay as raw hex in `WorldMap.css`** (ancient, medieval and early modern sea, land and ink). They are map paint, and the map redesign (#48) owns them. Every UI colour comes from a token. This leaves the first acceptance criterion partly open, on purpose, so this PR stays small.
2. The three extra tokens above.
3. `html` keeps the starter's 18px root size (16px at 1024px or narrower), so the rem-based map pins and labels, and the label fixture in `levels.test.ts`, are unchanged. Text sizes use the px tokens.
4. Fraunces loads with its optical-size axis, so large headings get the display cut. Browsers fetch only the subsets a page uses: Fraunces latin is 67 kB and Inter latin 48 kB.
5. Chip is a static label with no disabled state, so its tests cover role and label. Button and IconButton test role, label and disabled.
6. On the modern-world map (eras 4 and 5), the sea is paper and the land is line-coloured. These replace the starter's purple-tinted variables. #48 restyles the map.
7. Reset progress is a small ghost button and Next level is a secondary button. #47 and #48 redesign the header and the level-complete panel.

## Evidence

Headless Chrome against `npm run dev` with fresh localStorage. `document.fonts` reports Fraunces Variable and Inter Variable loaded, `h1` uses Fraunces, and the body is Inter at 18px/28.8px on #F6F1E7.

The game at 1280x800:

![laptop game](https://github.com/francisbrero/world-maths/blob/c5c986da74cc5f27ccf2b341fbd1b41dd621af9b/docs/dev/completed/issue-45/evidence/laptop-game.png?raw=true)

At 390x844, and the components on a surface panel (a throwaway gallery page, not committed):

<p><img src="https://github.com/francisbrero/world-maths/blob/c5c986da74cc5f27ccf2b341fbd1b41dd621af9b/docs/dev/completed/issue-45/evidence/phone-game.png?raw=true" width="260" alt="phone game"> <img src="https://github.com/francisbrero/world-maths/blob/c5c986da74cc5f27ccf2b341fbd1b41dd621af9b/docs/dev/completed/issue-45/evidence/phone-components.png?raw=true" width="260" alt="phone components"></p>

The components at 1280x800:

![components](https://github.com/francisbrero/world-maths/blob/c5c986da74cc5f27ccf2b341fbd1b41dd621af9b/docs/dev/completed/issue-45/evidence/laptop-components.png?raw=true)

Also: [a card open](https://github.com/francisbrero/world-maths/blob/c5c986da74cc5f27ccf2b341fbd1b41dd621af9b/docs/dev/completed/issue-45/evidence/laptop-card.png?raw=true) (card styling is #46) and [level complete](https://github.com/francisbrero/world-maths/blob/c5c986da74cc5f27ccf2b341fbd1b41dd621af9b/docs/dev/completed/issue-45/evidence/laptop-level-complete.png?raw=true).

- **No Vite starter CSS left, every colour from a token:** pass for UI colours. The era map palettes are deferred to #48 (decision 1).
- **Ink and ink-muted at least 4.5:1 on paper and surface:** pass (table above).
- **Fonts load from the bundle, not a CDN:** pass. `vite build` emits `fraunces-*-opsz-normal-*.woff2` and `inter-*-wght-normal-*.woff2`, and the fontsource CSS points only at those bundled files.
- **Button, Chip and IconButton component tests for role, label and disabled state:** pass. Chip has no disabled state (decision 5). Each test was seen failing on a deliberate break: no default type, `disabled` dropped, no aria-label, icon not hidden, tone ignored, role and label dropped.
- **Screenshot of the current game with the new base styles:** above.
- **`npm run verify`:** pass. 165 tests, then the build.

Size: M. About 330 production lines: 160 in `index.css`, 170 in `src/engine/ui/` (75 of them Button CSS), and token swaps in 5 CSS files. Plus 119 test lines.

## Review

One round with `hg:code-reviewer` (Codex), MATERIAL_FINDINGS true:
- The root font size moved from 18px to 16px, which shrank the map pins and labels and put the label fixture out of step. **Fixed** in the second commit.
- The era map hexes go against "every colour from a token". Accepted as deferred to #48 (decision 1). The `index.css` header comment says so.
- No Chip disabled test. Accepted: Chip has no disabled state (decision 5).
- The negative checks weren't recorded. They are now, in Evidence above.

No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

## Follow-ups (not blocking)

- #48: move the era map palettes into tokens or theme custom properties.
- #46: the card's answer and Close buttons are still browser buttons. They can use `Button` and `IconButton`.

## Rollback

Revert the merge commit. No content or saved progress is involved.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
