# #48 Map look, pins and the level-complete moment

Labels: engine. Milestone: UI refresh.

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

**Map**
- Frame the map as a panel: `--radius-lg`, `--shadow-panel`, a thin `--color-line` border, filling the width under the level heading.
- Keep the era map styles from #6 and #30, but check they sit well on the paper background; adjust sea and land tones if needed, without changing which regions show.

**Pins**
- Pins in ink with an accent ring; hover and focus enlarge slightly and show the ring; a done location shows a success check inside the dot; the pin whose card is open stays highlighted.
- Pin names in Inter `--text-sm` with a soft paper halo so they read over any map.
- Keep #29's label placement and framing, and the keyboard behaviour (pins are buttons).

**Level complete**
- Replace the green banner with a celebration that fits the style: a panel over the map with the level title, "You've completed the Ancient world" style copy, a count of places, and a primary "Continue to <next level>" button (or "You finished every level" at the end). A short, tasteful motion (ink stamp or confetti in accent and ink), off with reduced motion.

Use the tokens and components from #45 by name; if #45 hasn't merged when you push, rebase on it.

## Acceptance criteria

- [ ] Existing map, label and progression tests pass; new tests for the level-complete panel and its continue action.
- [ ] Screenshots of every era's map at 1280x800, and one at 390x844, plus the level-complete panel.
- [ ] `npm run verify` passes.

## Out of scope

#40 and #41 (pin spacing and cut-off region names); they follow this issue.

## Dependencies

Blocked by: none
- Soft: #45
