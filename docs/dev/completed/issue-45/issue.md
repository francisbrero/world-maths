# #45 Design system: tokens, fonts and base components

Labels: engine

## Context

The UI refresh (milestone "UI refresh"). The current look is the Vite starter's: a huge title, a "Reset progress" button as loud as the title, template purple, and a card whose history reads as one clump of grey text with tiny default answer buttons. The user chose:

- **Style: editorial atlas.** Warm paper background, serif headings, clean sans body text, deep ink with one terracotta accent. It should feel like a beautifully made history book, and fit the era maps already built.
- **Card: story, then challenge.** A side panel (a bottom sheet on phones): first the story, then a "Take the challenge" step with large answer tiles.

### Design tokens (shared contract)

#45 implements these as CSS custom properties in `src/index.css`. Other UI issues use them by these exact names, so they can be built in parallel.

| Token | Value | Use |
|---|---|---|
| `--color-paper` | #F6F1E7 | page background |
| `--color-surface` | #FFFDF8 | panels, cards |
| `--color-ink` | #1F2A37 | text, map ink |
| `--color-ink-muted` | #4B5563 | secondary text (must stay at or above 4.5:1 on paper and surface) |
| `--color-line` | #E3D9C6 | borders, timeline track |
| `--color-accent` | #B4532A | terracotta: primary actions, current level, pins |
| `--color-accent-soft` | #F3E0D6 | accent backgrounds |
| `--color-success` | #2F7D4F | correct, done |
| `--color-danger` | #B42318 | wrong answer |
| `--font-display` | Fraunces (serif) | headings, title, card title |
| `--font-body` | Inter (sans) | body text, buttons |
| `--text-sm` … `--text-3xl` | 14, 16, 18, 22, 28, 40 px | type scale (`--text-sm`, `--text-base`, `--text-lg`, `--text-xl`, `--text-2xl`, `--text-3xl`) |
| `--space-1` … `--space-8` | 4, 8, 12, 16, 24, 32, 48, 64 px | spacing scale |
| `--radius-sm` / `--radius-md` / `--radius-lg` | 6 / 12 / 20 px | corners |
| `--shadow-panel` | soft, warm, low | panels and the card |
| `--measure` | 62ch | max width of reading text |

## Goal

- Put the tokens above in `src/index.css` as custom properties, and remove the Vite starter styles (purple accent, `color-scheme: light dark`, template variables nobody uses). Light theme only for now.
- Self-host the two fonts with `@fontsource-variable/fraunces` and `@fontsource-variable/inter` (no request to a font CDN). Body text: Inter, `--text-lg`, line-height 1.6.
- Base styles: headings in Fraunces, links, focus ring (accent, visible on paper and surface), `::selection`, reduced-motion handling.
- Small shared components in `src/engine/ui/`: `Button` (primary, secondary, ghost; sizes), `Chip` (for dates and status), `IconButton` (with an accessible label). Keep them plain React + CSS.
- Record the two decisions in storyline.md's Decisions table: visual style (editorial atlas, with the token table's colours and fonts) and card layout (story, then challenge).

## Acceptance criteria

- [ ] No Vite starter CSS left; every colour in `src/` CSS comes from a token.
- [ ] Text contrast: ink and ink-muted at least 4.5:1 on paper and on surface (note the ratios in the PR).
- [ ] Fonts load from the bundle, not a CDN.
- [ ] Button, Chip and IconButton have component tests for role, label and disabled state.
- [ ] Screenshot of the current game with the new base styles in the PR.
- [ ] `npm run verify` passes.

## Out of scope

Redesigning the card (#46), header and timeline (#47), map (#48). Keep this PR small so it merges first.

## Dependencies

Blocked by: none