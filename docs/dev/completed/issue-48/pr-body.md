## Summary

Closes #48. **Complete for this slice.** The map now sits in a framed panel on the paper page, pins are ink dots with a terracotta ring, and finishing a level brings up a panel over the map in place of the old green banner. Built on #45's tokens and `Button` (#50) and rebased on #47's header and timeline (#52).

**What changes**

- `src/engine/WorldMap.css`: the map is a panel: `--radius-lg`, `--shadow-panel` and a 1px `--color-line` ring drawn in the shadow, so the pins' percentage positions stay exact. Pins are ink dots with a surface halo and an accent ring. Hover, keyboard focus and the pin whose card is open scale the dot by 1.15 and widen the ring. A done place is a success dot with a check. Pin names are Inter at `--text-sm`, weight 500, with a paper halo so they read over land, sea and borders. On phones they are 12px with 14px dots. The modern theme gets a quieter grey-blue sea and paper land. The three era themes keep their look and their region names.
- `src/index.css`: every base map's paint is now a `--map-*` token (sea, land, ink, region names for each theme). WorldMap.css has no raw hex left.
- `src/engine/WorldMap.tsx`: an `openId` prop marks the open pin (`data-open`). The done check is an SVG.
- `src/engine/LevelComplete.tsx` / `.css` (new): the panel. It has an ink stamp, "Level complete", "You've completed the <level> level", the number of places explored and a primary "Continue to <next level>". After the last level it shows "Journey complete" and "You finished every level". The stamp presses in with one ink ripple. Motion is off with reduced motion.
- `src/App.tsx` / `.css`: the map and the panel share one grid cell. The panel appears once the last card is closed, so it isn't hidden behind the card, and the map under it is `inert`. "Stay on this map" closes it until the player leaves the level. On phones the panel takes the map's place.
- `src/content/levels/levels.test.ts`: label and dot sizes kept in step with the CSS (14px and 20px on a laptop, 12px and 14px on a phone).

## Decisions I made (change any)

1. **Panel copy.** The heading is "You've completed the <level> level", not "the Ancient world". With titles like "18th and 19th centuries", "the ... world" reads badly. After the last level the heading is "You finished every level", with "The 20th century level was the last one."
2. **The panel can be closed.** "Stay on this map" (quiet button) hides it until the player moves to another level, so the cards of a finished level can still be reread. On the last level, "Back to the map" is the only button. Without it, the last map would stay covered. Coming back to a finished level from the timeline shows the panel again.
3. **The panel waits for the card.** It appears when the last card closes, not behind the still-open card. The map under it is inert, so its pins can't be tabbed to.
4. **On phones the panel replaces the map.** The phone map is 169px tall and can't hold the panel.
5. **Phone pin names stay 12px.** The issue asks for `--text-sm` (14px). That size is used on a laptop, but on a phone it would crowd #29's label placement before #40 sorts out pin spacing.
6. **An ink stamp, not confetti.** It fits the history-book look better.
7. **Base-map colours are tokens** (`--map-ancient-land` and so on), as the coordinator asked.

## Evidence

Headless Chrome (playwright-core with local Google Chrome) against `npm run dev`, at 1280x800 and 390x844, with the real tokens and fonts from #50. Each level opens with its first place done, so a done pin shows. The laptop shots hover the second pin.

| Era | Laptop 1280x800 | Phone 390x844 |
|---|---|---|
| 1 Ancient | <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/laptop-ancient.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/phone-ancient.png?raw=true" width="180"> |
| 2 Medieval | <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/laptop-medieval.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/phone-medieval.png?raw=true" width="180"> |
| 3 Renaissance and early modern | <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/laptop-early-modern.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/phone-early-modern.png?raw=true" width="180"> |
| 4 18th and 19th centuries | <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/laptop-18th-19th-centuries.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/phone-18th-19th-centuries.png?raw=true" width="180"> |
| 5 20th century | <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/laptop-20th-century.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/phone-20th-century.png?raw=true" width="180"> |

**Level complete**

| Laptop | Phone | After the last level |
|---|---|---|
| <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/laptop-level-complete.png?raw=true" width="360"> | <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/phone-level-complete.png?raw=true" width="180"> | <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/laptop-last-level-complete.png?raw=true" width="360"> |

**Open pin** (the card overlay is hidden in this shot so the highlighted Bhillamala pin shows): <img src="https://github.com/francisbrero/world-maths/blob/6ab6543e65b5be9d3aece227fae6a532e94da155/docs/dev/completed/issue-48/evidence/laptop-open-pin.png?raw=true" width="420">

- **Existing map, label and progression tests pass; new tests for the panel and its continue action** -> pass. `LevelComplete.test.tsx` checks the copy, the place count, Continue, the last-level variant and dismiss. In `App.test.tsx`, the panel is checked absent while the card is open and present after Close. "Continue to <next>" moves to level 2 and resets the level progress bar. "Stay on this map" shows the map, and the panel comes back after a round trip through the timeline. The map is inert under the panel. `WorldMap.test.tsx` covers the open pin and the done check. Each new check failed when I broke the code it guards: Continue wired to dismiss, `onContinue` a no-op, dismissal ignored, `inert` removed, `data-open` dropped, and the panel shown while a card is open.
- **Screenshots of every era at 1280x800, one at 390x844, and the level-complete panel** -> above, plus every era on a phone.
- **`npm run verify` passes** -> pass, 182 tests, after rebasing on origin/main at 7d5ab70 (#50, #51, #52).
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: M, about 455 production lines in 8 files (`LevelComplete.css` is 182 of them), plus 109 test lines.

## Review

Round 1 used `hg:code-reviewer` (Codex) before the rebase on #50, with MATERIAL_FINDINGS true. Fixed:
- the panel played its animation behind the still-open card; it now waits for the card to close;
- pins under the panel were still reachable by keyboard; the map is now `inert`;
- the `.world-map svg` rule enlarged the check icon; the rule is now `.world-map > svg`.

The undefined-tokens finding was settled by rebasing on #50. I kept the LevelComplete unit tests the reviewer called overlapping, because they guard the copy and the last-level variant. Round 2 was my own review after the rebases on #50 and #52, with nothing material.

## Known limits and follow-ups (not blocking)

- Era 4 on a phone: the Göttingen and Halle dots still touch, and a hovered dot can cover its neighbour. That is #40.
- Region names cut off at the frame edge (for example "MONGOL EMP…" on era 2) are #41.
- The location card still opens as a centred overlay. The side panel is #46.

## Rollback

Revert the merge commit. Saved progress isn't touched.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
