## Summary

Closes #4. **Complete for this slice:** this closes the V0 walking skeleton (storyline.md, Versions). The player clicks the Alexandria pin, reads the card and answers the strawberry question. A wrong pick says "Not quite, try again." The right pick (3) stamps the card ACCOMPLISHED with a CSS animation, turns the pin green with a check, and slides in a "Level complete! You finished Placeholder level." banner.

- `App` shows the level title and period, keeps the done ids in memory, and opens the card as a centered overlay over the map.
- `LocationCard` gets an optional `accomplished` prop, so reopening a done pin shows the card already stamped with its answers locked.
- CSS keyframes only, no animation library. Both animations are switched off under `prefers-reduced-motion`.

**Review decisions:** the code review and Gate 3 were skipped at your request, so no reviewer saw this diff. Assumed defaults (change any): the card opens as a centered overlay; the banner reads "Level complete! You finished <level title>."

**Decisions taken at intake:** the banner shows when every location in the level is done, not after each one. A reopened done card stays accomplished. Progress is not saved across reloads (#5).

**Follow-up:** none needed for V0.

## Stories

- **Story 1: Play the V0 loop.** Click the pin, read the card, pick a wrong answer and then the right one, and see the card stamped accomplished, the pin marked done and the congratulations banner.

## Evidence

- **Story 1, integration test** -> pass -> `src/App.test.tsx › plays the V0 loop: pin, wrong answer, right answer, accomplished card and banner` (new), plus `reopens a done card as accomplished` (new) and `LocationCard.test.tsx › starts accomplished with the options locked when accomplished is set` (new).
- **Story 1, checked in the browser** -> pass -> `npm run dev`, driven in headless Chrome: click Alexandria, pick 1, pick 3, Close.
- **Story 1, `npm run verify`** -> pass (check, 38 tests, build) on the pushed tree.
- Not verified: the animations themselves are not asserted in tests (jsdom runs no CSS); they were checked visually in the browser. There is no CI yet.

| Wrong answer | Accomplished + banner | Back on the map |
|---|---|---|
| ![wrong](https://github.com/francisbrero/world-maths/raw/eff74684312546172b7c700403700e04b7428709/docs/dev/active/issue-4/evidence/2-wrong.png) | ![accomplished](https://github.com/francisbrero/world-maths/raw/eff74684312546172b7c700403700e04b7428709/docs/dev/active/issue-4/evidence/3-accomplished.png) | ![done pin](https://github.com/francisbrero/world-maths/raw/eff74684312546172b7c700403700e04b7428709/docs/dev/active/issue-4/evidence/4-done-pin.png) |

Size: S, 131 production lines in 4 files (App.tsx, App.css, LocationCard.tsx, LocationCard.css).

## Rollback

Revert the merge commit. Nothing is stored or migrated.

[Supporting evidence](https://github.com/francisbrero/world-maths/pull/19#issuecomment-7853288039)
