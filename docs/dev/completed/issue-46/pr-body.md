## Summary

Closes #46. The location card is now a panel that slides in from the right, with the map still visible and clickable beside it. On phones (under 720px) it is a bottom sheet. It opens on the story: the place, the title, chips for the date and the level, the paragraphs, and an optional key fact as a pull quote. "Take the challenge" then shows the question as large answer tiles. The answer rules haven't changed: two tries, a hint after the first wrong answer, a new question after two, the current question remembered, and the accomplished state.

Rebased on #45, #47 and #48. The close button, the back link, the footer actions and the chips use #45's `IconButton`, `Button` and `Chip`.

**What changes**

- `src/engine/LocationCard.tsx` / `.css`:
  - **Story step:** eyebrow, title in Fraunces at `--text-2xl`, date and level chips, paragraphs at `--text-lg` in ink capped at `--measure`, and the key fact after the first paragraph. The footer holds "Take the challenge", and on phones it stays on screen while the story scrolls.
  - **Challenge step:** a "Back to the story" link, the prompt at `--text-xl`, and lettered tiles at least 56px tall.
  - **Answer feedback:** a wrong tile shakes, turns danger and shows a cross. The hint appears in an accent-soft box. A right tile turns success and shows a tick, the explanation appears below it (the content type always had `explanation`, but the card never showed it), and the footer offers "Back to the map".
  - **Accomplished:** the stamp is restyled for paper and ink, in the header.
  - **Closing:** `IconButton`, Escape, tapping the dimmed map on phones, or "Back to the map".
  - **Focus:** moves into the panel when it opens and back to the pin when it closes. After a pick, it moves to the next option or to the next action. Animations follow `prefers-reduced-motion`.
- `src/App.tsx` / `App.css`: the full-screen overlay is gone. While a card is open on a wide screen, the page gets a right margin the width of the panel, so the map shrinks beside it instead of hiding under it. App passes the level title to the card.
- `src/engine/types.ts`, `validate.ts`, `docs/content.md`: an optional `keyFact` on the card. It must be non-empty and at most 160 characters, and it is documented. No key facts are written here; that is a separate issue.

## Screenshots

At 1280x800 and 390x844, headless Chrome, Ancient level, Babylon. **The key fact in the story shots was added to the Babylon card locally, for the screenshots only.** This PR ships no key fact content.

| Step | Laptop | Phone |
|---|---|---|
| Story | ![laptop-1-story](https://github.com/francisbrero/world-maths/blob/2c5f55a7a6468697af0554fcbd1c9cfa41a8e0d8/docs/dev/completed/issue-46/evidence/laptop-1-story.png?raw=true) | ![phone-1-story](https://github.com/francisbrero/world-maths/blob/2c5f55a7a6468697af0554fcbd1c9cfa41a8e0d8/docs/dev/completed/issue-46/evidence/phone-1-story.png?raw=true) |
| Challenge | ![laptop-2-challenge](https://github.com/francisbrero/world-maths/blob/2c5f55a7a6468697af0554fcbd1c9cfa41a8e0d8/docs/dev/completed/issue-46/evidence/laptop-2-challenge.png?raw=true) | ![phone-2-challenge](https://github.com/francisbrero/world-maths/blob/2c5f55a7a6468697af0554fcbd1c9cfa41a8e0d8/docs/dev/completed/issue-46/evidence/phone-2-challenge.png?raw=true) |
| Wrong answer with hint | ![laptop-3-wrong-hint](https://github.com/francisbrero/world-maths/blob/2c5f55a7a6468697af0554fcbd1c9cfa41a8e0d8/docs/dev/completed/issue-46/evidence/laptop-3-wrong-hint.png?raw=true) | ![phone-3-wrong-hint](https://github.com/francisbrero/world-maths/blob/2c5f55a7a6468697af0554fcbd1c9cfa41a8e0d8/docs/dev/completed/issue-46/evidence/phone-3-wrong-hint.png?raw=true) |
| Accomplished | ![laptop-4-accomplished](https://github.com/francisbrero/world-maths/blob/2c5f55a7a6468697af0554fcbd1c9cfa41a8e0d8/docs/dev/completed/issue-46/evidence/laptop-4-accomplished.png?raw=true) | ![phone-4-accomplished](https://github.com/francisbrero/world-maths/blob/2c5f55a7a6468697af0554fcbd1c9cfa41a8e0d8/docs/dev/completed/issue-46/evidence/phone-4-accomplished.png?raw=true) |

## Decisions I made (change any)

1. A card always opens on the story, done ones too. On a done card the button reads "See the challenge".
2. On wide screens the page moves left to make room for the panel, so no pin is ever under it. There is no backdrop there. On phones the sheet dims the map, and tapping the map closes it.
3. Panel width is `clamp(360px, 40vw, 520px)`: 512px at 1280.
4. The tiles go 2 to a row only when every option is 16 characters or shorter, the panel's content is at least 400px wide and the screen is at least 720px wide. 135 of the 1,160 options are over 30 characters, and at half a panel width they wrap to 3 or 4 lines.
5. Tiles carry letters A to D, hidden from screen readers. A marked tile shows a cross or a tick, so the state doesn't rely on colour alone.
6. After two wrong tries the right answer is still not shown, as before: the question can come back after the card restarts.
7. The key fact is upright Fraunces with an accent rule. The self-hosted Fraunces has no italic, and `font-synthesis` is off.

## Evidence

- **The story step shows first** → pass (`LocationCard.test.tsx`, "opens on the story…").
- **"Take the challenge" shows the question** → pass ("Take the challenge shows the question, and the back link returns to the story"). Going back to the story keeps the answer state.
- **Escape closes** → pass (LocationCard and App tests).
- **Focus returns to the pin** → pass (App test, after Close and after Escape from the keyboard). The headless Chrome run shows the same: after "Back to the map", focus is on the "Babylon (done)" pin at both sizes.
- **Existing behaviour** → pass. Every two-tries, hint, rotation, current-question and accomplished test still passes. They now click "Take the challenge" first.
- **`keyFact` is optional, validated and documented** → pass. `validate.test.ts` accepts 160 characters and rejects empty text and 161 characters. It is documented in `docs/content.md`.
- **`npm run verify`** → pass, 192 tests, after rebasing on origin/main at 1fea58d (#45, #47 and #48).
- **The new tests catch breakage.** Each was run against a broken version and failed:
  - focus not restored on close;
  - no Escape listener;
  - the card opening on the challenge;
  - no `keyFact` length check;
  - focus not moved after a pick.
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: M. About 280 production lines (`LocationCard.tsx` +200/-52, `LocationCard.css` +391/-25, App 20, types and validate 13), plus 140 test lines.

## Review

One round with `hg:code-reviewer` (Codex), MATERIAL_FINDINGS false.

- **Fixed:** at a 500 to 719px viewport the bottom sheet showed 2 columns. The grid now also needs a 720px screen.
- **Fixed:** after a pick, the tile is disabled while it has focus, so keyboard focus fell to the page. Focus now moves to the next option or action, with a test.
- **Fixed:** two duplicated assertions were removed. The App-level checks stay.
- **Answered:** the request for proof that the tests fail on breakage. See the list in Evidence.
- **Declined:** Safari doesn't focus a button on mouse click, so focus can't return to a pin clicked with the mouse there. Keyboard users, who need focus return, do focus the pin in Safari, and REVIEW.md skips edge-case browsers. Listed below.

## Known limits and follow-ups

- **Safari, mouse only:** focus doesn't return to the pin after closing, for the reason above. A fix would have WorldMap tell App which pin was clicked.
- **Key facts:** none are written yet. That is the separate content issue.

## Rollback

Revert the merge commit. Saved progress is not touched.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
