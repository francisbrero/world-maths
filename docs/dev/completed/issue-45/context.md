# Issue #45 context

## Decisions

- Branch feat/issue-45-design-system from origin/main at ec86009. decided by: coordinator
- Tokens use the issue's names and values. Three extras: `--color-accent-strong` (#964B2D) for accent text, links and hover, because the accent itself is 4.43:1 on paper, under 4.5; `--color-on-accent` (surface) for text on accent and success fills; `--color-scrim` (ink at 45%) for the card overlay. decided by: default
- Fraunces is loaded with its optical-size axis (`@fontsource-variable/fraunces/opsz.css`), so large headings get the display cut. Inter is the wght-only file. decided by: default
- `html` keeps the 18px root (16px at 1024px or narrower) the starter had, so rem-based map pins, labels and the levels.test.ts label fixture are unchanged. Body text is `--text-lg` (18px) at every width. decided by: review finding 4
- The era base-map palettes in WorldMap.css (ancient, medieval, early modern hexes) stay as they are: they are map paint and #48 redesigns the map. Every UI colour reads a token. decided by: default (scope, keep the PR small for the parallel sessions)
- The card, timeline and map CSS only swap the removed starter variables for tokens; the modern-world map gets paper sea and line-coloured land. decided by: default
- App's Reset progress becomes a small ghost Button and Next level a secondary Button on the success banner. decided by: default
- Chip is a static span with a tone (neutral, accent, success, danger), text always ink. It has no disabled state, so its tests cover role and label only. decided by: default
- IconButton requires `label` (aria-label, and the tooltip unless `title` is given); its icon is aria-hidden; ghost by default. decided by: default
- Button `type` defaults to "button". Variants set via `data-variant`/`data-size`. decided by: default

## Contrast

| Text | on paper #F6F1E7 | on surface #FFFDF8 |
|---|---|---|
| ink #1F2A37 | 12.91:1 | 14.30:1 |
| ink-muted #4B5563 | 6.71:1 | 7.43:1 |
| accent-strong #964B2D (links) | 5.58:1 | 6.18:1 |
| accent #B4532A | 4.43:1 (not used for text on paper) | 4.91:1 |

Primary button text (surface on accent) 4.91:1. Chip text is ink on every tint (11.7:1 or more).

## Gates

- Plan review: skipped (CLAUDE.md; mostly CSS, about 330 production lines)
- Gate 1 / Gate 3: not asked (background run; decisions listed for the PR)
- Tracker: GitHub only
- CI: none; `npm run verify` is the gate

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
Reviewed head: ab0c11a
MATERIAL_FINDINGS: true
- [high] era map palettes are raw hex, against "every colour from a token" → accepted as deferred to #48 (decision above); the index.css comment now says so
- [high] no Chip disabled test → accepted: Chip has no disabled state (decision above); its test checks it is not a control
- [major] negative checks not recorded → done, see Test Evidence
- [major] root font moved from 18px to 16px, shrinking map pins and leaving the label fixture out of step → fixed in a500123

Round 2: not run. The one code fix restores the starter's root size exactly.

## Test Evidence

Each component test seen failing on a deliberate break (reverted after):
- Button without the default type → 2 tests failed
- Button dropping `disabled` → 2 failed
- IconButton without aria-label → 1 failed
- IconButton icon not aria-hidden → 1 failed
- Chip ignoring tone → 1 failed
- Chip dropping role/aria-label → 2 failed
- npm run verify at a500123: check, 165 tests, build pass; the build emits the Fraunces and Inter woff2 files under dist/assets.

## Story Evidence

npm run dev, playwright-core driving local Chrome headless, fresh localStorage, at 1280x800 and 390x844:
- document.fonts reports "Fraunces Variable" and "Inter Variable" loaded; h1 uses Fraunces, body Inter 18px/28.8px on #F6F1E7
- evidence/laptop-game.png, phone-game.png: the game on the new base styles
- evidence/laptop-card.png: a card open (card styling is #46)
- evidence/laptop-level-complete.png: Next level as a secondary Button
- evidence/laptop-components.png, phone-components.png: Button, Chip and IconButton on a surface panel (a throwaway gallery page, not committed)

## Docs Impact

- storyline.md: decisions 11 (visual style) and 12 (card layout)
