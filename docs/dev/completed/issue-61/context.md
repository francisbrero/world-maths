# Issue #61 context

## Decisions

- Worktree: accepted the session's worktree, branch feat/issue-61-card-flow from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- `Card.beats` is optional in the TS type (the contract writes it required). A card needs `beats` (2 to 4) or the older `history`; when both are given, beats win. A required `beats` would break every Card literal in the tests of the eight parallel sessions and contradicts "old history files keep loading". decided by: default
- `Visual` is typed loosely (`{ kind: string } & Record<string, unknown>`), validated as an object with a non-empty `kind`; #62 owns the exact shape and the per-kind checks (validate.ts has a `visual` function for it to fill). decided by: issue
- Beat text over 50 words fails validation (the contract's limit), so content sessions see it in npm test. decided by: default (contract)
- Visual stand-in lives in `src/engine/card/BeatVisual.tsx`, not `src/engine/visuals/Visual.tsx`, so the two PRs don't add the same file. #62 swaps the one import in `card/StoryStep.tsx`. It receives `place: { mapId, lat, lon }` for #62's map inset; LocationCard gains an optional `mapId` prop that App fills with `level.map`. decided by: default
- Tabs sit in a bar at the top of the card with the close button; the old "Back to the story" link is gone (the Story tab replaces it). Tabs are numbered 1 to 3 (numbers hidden from screen readers); a place without an explorable has no Try it tab (Story · Challenge). decided by: default (issue: "tabs at the top")
- Tabs use automatic activation: arrows, Home and End select and focus a tab; Left/Right wrap. decided by: default (WAI-ARIA tabs pattern)
- Footer per step: Story has dots (buttons that jump to a beat) above Back and Next; on the last beat Next reads "Try it" (or "Take the challenge" / "See the challenge" without an explorable). Try it has "Take the challenge" / "See the challenge". Back is disabled on the first beat, and focus moves to Next when Back disables. decided by: default
- Arrow keys turn beats anywhere in the card while the Story step is shown, except on the tabs (which use arrows themselves) and in form fields. They stop at the first and last beat. Swipe: at least 40px horizontally and 1.5 times the vertical move; it never leaves the story step. decided by: default
- The key fact moves from after the first paragraph to the last beat, for history cards too (contract). decided by: contract
- Takeaway: shown after the widget's first `onInteract` or "Show me"; stays shown for the rest of the card's life (switching tabs keeps it); focus moves to it after Show me. The beat index is kept when the player leaves and returns to the story. Only the active step is mounted, so a widget's own state resets when the player leaves Try it. decided by: default
- On phones the bottom sheet now has one height (90dvh) for every step and beat, so it doesn't grow and shrink as the player moves through beats and tabs. decided by: default (seen in screenshots)
- Back on the first beat is `aria-disabled` (dimmed, does nothing), not `disabled`, so keyboard focus never drops out of the card whether the player clicks, presses ArrowLeft or swipes. decided by: review round 1
- Arrow keys with Alt, Ctrl, Meta or Shift are left to the browser (Alt+Left is Back). decided by: review round 1
- The tabs size by their own width (container query): under 320px of room the gap tightens, under 300px the numbers hide. Covers the 360px side panel at 720 to 900px screens. decided by: review round 1
- Narrow footer (under 340px of content: a 320px phone, or the 360px panel at a 720px screen): Back shows only its arrow, its accessible name stays "Back". decided by: default (seen in browser)
- storyline.md decision 12 (card layout) updated for the three steps. decided by: AGENTS.md rule 8

## Gates

Gate 1: not asked (background session); requirements taken as written, size L
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: none. Base: main
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Background session, short plan; CLAUDE.md keeps plans short.

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: false
- [high] screenshots not in the PR body → answered: evidence/ is in this folder and linked from the PR body
- [major] Back disabled on the first beat drops focus after ArrowLeft or a swipe → fixed in 3d7d3a1: aria-disabled instead of disabled, with a test
- [major] tabs could touch Close in the 360px side panel (720 to 900px screens) → fixed in 3d7d3a1: container query on the tabs; measured in Chrome at 320 to 1280px, no overlap
- [major] explorable kind and params-shape errors don't name the place and kind → fixed in 3d7d3a1
- [major] no failing-regression evidence → answered: mutations below, copied into the PR body
- [minor] End key not really tested → fixed in 3d7d3a1
- [minor] arrow keys with modifiers hijacked → fixed in 3d7d3a1, with a test
- [minor] validate test named for history but didn't test it; no beats-and-history case → fixed in 3d7d3a1 (validate and LocationCard tests)
Converged at: 3d7d3a1 (fixes small, each with a test; no second round)

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Test Evidence

- npm run verify at 3d7d3a1: pass, 329 tests.
- npm run verify at 9468ae8: pass, 325 tests.
- Mutations, each seen failing: arrow keys ignored (1 test), swipe ignored (1), onInteract not revealing the takeaway (1), widget validate result ignored (1), tab arrows not selecting (1), history beats dropped after the first (3).

## Story Evidence

- `npx vite` and playwright-core driving local Chrome headless at 1280x800 and 390x844 (phone as a touch device at 2x). Syracuse was given 3 beats (portrait, figure, formula) and a `polygon-squeeze` explorable locally for the screenshots only; the content file was restored after. evidence/{laptop,phone}-{1..6}.png, phone-7 a real history-only card (Babylon).
- In the browser: ArrowLeft/ArrowRight turn beats (3 → 2 → 3); on the phone a CDP touch swipe right and left turns beats (3 → 2 → 3); ArrowLeft on the Challenge tab selects and focuses Try it.
- No button overflows the card at 320, 360, 390, 720 and 1024px wide on a history card's last beat ("Take the challenge" beside Back).

## Docs Impact

- docs/content.md: beats, the older history format, keyFact on the last beat, explorable, the explorable params error, the example in the new format (checked against validateLevel).
- storyline.md: decision 12.
