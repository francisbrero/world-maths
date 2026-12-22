# Issue #95 context

## Decisions

- Worktree: accepted the session's worktree, branch fix/issue-95-focus-button from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- The map reports the pin through its existing callback: `onSelect(id, pin)`, with the pin button as the second argument. App keeps it in state beside `openId` and gives it to LocationCard as `opener`. decided by: default (issue: "have the map report which pin was activated")
- LocationCard reads `opener` once, when it opens (the card is keyed by geography), and falls back to `document.activeElement` when no opener is given. The existing rule stays: focus goes back only when it is in the card or was lost, so a player who moved on (e.g. to the timeline) keeps their place. decided by: default
- Button: `ButtonProps` is `ComponentPropsWithRef<'button'>`, since React 19 passes `ref` as a prop (no forwardRef). IconButton spreads its props into Button, so it forwards the ref with no change of its own. decided by: default
- Danger variant: the header's colours moved into Button.css as they were (fill and border --color-danger, text --color-on-accent; hover mixes 15% ink in). The hover now darkens the border with the fill, which the header's version kept at plain danger. decided by: default
- Header: refs on the menu button and Cancel replace `querySelector` on class names; the `header__cancel` and `header__danger` classes are gone. decided by: issue

PR: https://github.com/francisbrero/world-maths/pull/98

## Gates

Gate 1: not asked (background session); requirements taken as written, size S
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: none. Base: main
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Under 200 lines (CLAUDE.md).

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: false
- [major] no record that the new tests fail without the fix → answered: see Test Evidence (mutations run before review, recorded here)
- [major] IconButton ref test overlaps the Header focus tests → declined: the issue asks for IconButton ref if useful, and a direct unit test keeps the guarantee if the Header ever stops using IconButton
Converged at: round 1, no code changes

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Test Evidence

- npm run verify: pass, 887 tests, after rebasing on origin/main at e6c0dd3 (#97).
- Mutations, each seen failing and reverted:
  - App passes `opener={null}` (the old behaviour): both new App focus tests fail (focus stays on the page).
  - Button drops `ref` from its props: the Button and IconButton ref tests fail, and two Header tests fail (Cancel not focused on the confirmation, menu button not focused after Escape).

## Story Evidence

npx vite, playwright-core 1.51 driving WebKit and Chromium headless at 1280x800 and 390x844 (phone as a touch device: taps), Ancient level, fresh localStorage:
- Normal clicks and taps: after Close and after Escape focus is on the Babylon pin in both engines at both sizes. The Reset confirmation focuses Cancel, Reset has data-variant danger with background rgb(180, 35, 24), border the same and text rgb(255, 253, 248), and Escape puts focus back on the menu button.
- Playwright's WebKit focuses a button on click (real Safari on macOS doesn't), so Safari was emulated with a capture-phase mousedown preventDefault on buttons, which stops the focus the same way. On this branch: focus back on Babylon after Close, after Escape, and on Thebes after Thebes was clicked while Babylon's card was open, in both engines. On origin/main (ac3bb09, same emulation): focus on the page body in all three cases.
- evidence/webkit-laptop-2-closed-focus-on-pin.png, evidence/webkit-laptop-3-reset-confirm.png, evidence/chromium-phone-2-closed-focus-on-pin.png, evidence/chromium-phone-3-reset-confirm.png

## Docs Impact

- storyline.md: N/A, no decision changes (decision 11 already names the shared Button).
- docs/content.md, docs/game-cards.md: N/A, engine only.

## Size

S: about 45 production lines in 7 files (Button.tsx, Button.css, Header.tsx, Header.css, WorldMap.tsx, App.tsx, LocationCard.tsx), 80 test lines. source: numstat
