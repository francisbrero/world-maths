# #46 Location card: side panel with story, then challenge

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

Rebuild `LocationCard` as a panel that slides in from the right on wide screens (the map stays visible and usable beside it) and as a bottom sheet on phones (under 720px).

**Story step**
- Header: location name as an eyebrow, the card title in Fraunces at `--text-2xl`, a `Chip` with the date and one with the level title.
- History paragraphs with real spacing (`--space-4` between them), `--measure` max width, `--text-lg` Inter, ink colour (not grey).
- An optional pulled-out key fact: add an optional `keyFact` string to the content types and validation (at most 160 characters). When present, show it as a styled pull quote after the first paragraph. Content for it comes in a separate issue.
- A primary "Take the challenge" button at the bottom, sticky on phones.

**Challenge step**
- A back link to the story.
- The prompt in `--text-xl`, then the options as large tiles (full-width on phones, a 2-column grid on wide screens), at least 48px tall, keyboard-operable.
- Feedback in the existing flow (two tries, hint after the first wrong answer, rotation after two, "Next question"/"Try again"): the wrong tile shakes briefly and turns danger, the hint appears in a soft accent box, the right tile turns success and the explanation appears below.
- On success: keep the existing accomplished stamp, restyled for paper and ink, and a clear "Back to the map" action.

**Both**
- Close with an IconButton and with Escape; focus moves into the panel when it opens and back to the pin when it closes.
- Animations respect `prefers-reduced-motion`.
- Use the tokens and the components from #45 by name. If #45 hasn't merged yet when you push, rebase on it; until then write against the token names in the table above.

## Acceptance criteria

- [ ] Existing card behaviour and tests still pass (two tries, hint, rotation, remember current question, accomplished).
- [ ] New tests: the story step shows first; "Take the challenge" shows the question; Escape closes; focus returns to the pin.
- [ ] `keyFact` is optional, validated, and documented in docs/content.md.
- [ ] Screenshots at 1280x800 and 390x844 of the story step, the challenge step, a wrong answer with the hint, and the accomplished state.
- [ ] `npm run verify` passes.

## Out of scope

Writing key facts for each location (separate content issue).

## Dependencies

Blocked by: none
- Soft: #45 (tokens and base components)
