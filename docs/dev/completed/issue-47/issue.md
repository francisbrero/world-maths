# #47 Header and timeline: compact, quiet, with progress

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

**Header**
- A compact top bar: "World Maths" in Fraunces at `--text-xl` on the left, not a giant centred title.
- On the right: progress for the current level (e.g. "2 of 6 places"), and a menu (IconButton) holding "Reset progress", which asks for confirmation before it wipes anything.
- The level heading below the timeline: level title in Fraunces `--text-2xl`, period as a muted line, and a short level progress bar in the accent colour.

**Timeline**
- Slimmer: a thin `--color-line` track, small dots, the current level as a filled accent dot with its title in ink, done levels with a success check, locked levels muted with a small lock icon instead of the word "Locked".
- Keep everything #7 built: horizontal scroll, select completed and current levels, current level centred.
- Also deliver #44 here: on a phone, a fade and an arrow at whichever edge has more stops, gone at the end of the strip. Put "Closes #44" in the PR.

Use the tokens and components from #45 by name; if #45 hasn't merged when you push, rebase on it.

## Acceptance criteria

- [ ] Existing timeline and progression tests pass; new tests for the progress text, the reset confirmation, and the edge cues (#44).
- [ ] Screenshots at 1280x800 and 390x844.
- [ ] `npm run verify` passes.

## Out of scope

The card (#46), the map (#48).

## Dependencies

Blocked by: none
- Soft: #45



Comments: none
