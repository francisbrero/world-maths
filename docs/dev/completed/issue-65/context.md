# Issue #65 context

## Decisions

- Worktree: the session's own, branch feat/issue-65-widgets-3 from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- coin-runs = longest run of one face in n flips, with its exact distribution. decided by: default
- log-scale range must start at 1; fixed ruler to max². decided by: default
- complete-square: two-halves figure, to scale; validate rejects pieces too small to see. decided by: default
- Optional params (stage; a, b; coefficients, area; dice, target, score, stake, flips) documented in docs/game-cards.md. decided by: default
- Readouts: exact or ≈; params checked against the grid each widget can show. decided by: code review round 1
- Each widget remounts on new params or mode. decided by: code review round 1
- Figure mode draws in a 3:2 viewBox that fills the beat and tap-question frame. decided by: coordinator (#62, #68)
- No committed gallery; screenshots from an uncommitted local page. decided by: default

## Gates

Gate 1: not asked (background session); requirements taken as written, size L
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: none. Base: main, rebased on #61 (#74), #62 (#75), #68 (#76), #66 (#77)
Tracker: GitHub only, no Jira

## Plan Review

Skipped: background session, short plan (CLAUDE.md).

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: true
- [high] complete-square steps rounded to 2 decimals shown as exact → fixed (4 decimals, else ≈), test
- [high] log-scale product rounded shown with "=" → fixed (≈), test
- [major] a/b off grid snapped silently → fixed (validate rejects), test
- [major] state read once from params → fixed (remount keyed on params and mode), test
- [major] float edge at x = b/10 → fixed (epsilon), test; thin rectangles now rejected
- [major] long stake title overflow → fixed (own line), test
- [major] registry tests duplicated → declined (shared index.test.tsx is edited by five sessions)
- [major] no placement test / no mutation record → fixed (cursor and slide placement test; mutations below)
- [minor] tiny rectangles → fixed with the thin-rectangle check

Round 2: in-model (self) after the fixes and the rebase on #61/#62/#68. MATERIAL_FINDINGS: false

## CI Green Gate

No CI in this repo (profile: none). npm run verify is the gate.

## Test Evidence

- Maths: see pr-body.md Evidence. Mutations that turned tests red: cursor at log(a+b); k <= needB; corner = 2·half; integral / (i + 2); compositions limited to k − 1; onInteract guard removed.
- npm run verify: pass, 665 tests, on origin/main at d215274 (after #66; registry kept both sides).

## Story Evidence

- npx vite on an uncommitted gallery page (mock card panel, and #62's Visual for figures), playwright-core driving local Google Chrome headless, 1280x800 and 390x844 at 2x, reduced motion.
- Interactive: drags (half, corner, slide), keyboard on range inputs, button presses; onInteract counted once per page in every run.
- evidence/{laptop,phone}-<widget>-interactive*.png and evidence/{laptop,phone}-frame-<widget>.png.

## Docs Impact

- docs/game-cards.md: four catalogue rows list the optional params and limits.
- storyline.md, docs/content.md: N/A.

## Size

Measured: L, prod 2738 lines, tests 775 lines. source: numstat

## Worktrees

/Users/francis/world-maths/.claude/worktrees/agent-a7affbb00fecb928d · feat/issue-65-widgets-3 (own, accepted)
