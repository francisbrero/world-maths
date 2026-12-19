# Issue #48 context

## Decisions

- Worktree: accepted the session's worktree, branch feat/issue-48-map-look from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- Rebased on #50 (#45 tokens, fonts, Button) and #52 (#47 header and timeline). LevelComplete uses Button; App keeps #47's Header and LevelHeading. decided by: coordinator
- Base-map colours are --map-* tokens in src/index.css; WorldMap.css has no raw hex left. decided by: coordinator
- Panel heading "You've completed the <title> level"; last level "You finished every level". decided by: default (issue copy, level titles like "18th and 19th centuries" read badly as "the ... world")
- "Stay on this map" closes the panel until the player leaves the level; on the last level the only action is "Back to the map". decided by: default (without it the last map stays covered)
- Panel waits until the last card is closed; the map under it is inert. decided by: code review round 1
- Phones: the panel takes the map's place (a 169px map can't hold it). decided by: default
- Phone pin labels stay 12px (laptop --text-sm 14px), dots 20px / 14px. decided by: default (keeps #29's placement test passing; #40 handles spacing)
- Ink stamp with one ripple rather than confetti. decided by: default

## Gates

Gate 1: not asked (background session); requirements taken as written, size M
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: none (soft #45, merged as #50 before push). Base: main
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Background session, short plan; CLAUDE.md keeps plans short.

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
Reviewed head: 06b9d25 (before the rebase on #50)
MATERIAL_FINDINGS: true
- [high] tokens undefined → settled by rebasing on #50
- [high] panel mounts behind the still-open card → fixed: shown only when no card is open; App test checks it is absent with the card open and present after Close (red when the check is removed)
- [high] screenshots → in the PR body and evidence/
- [major] pins under the panel still tabbable on desktop → fixed: the map wrapper is inert while the panel shows; App test checks it (red when inert is removed)
- [major] LevelComplete callback tests overlap App tests → kept: they are the unit-level guard for the copy, plural and last-level variants
- [minor] .world-map svg overrides the check svg size → fixed: rule scoped to .world-map > svg

Round: 2/2
Reviewer: in-model (self), after the rebase on #50 and #52
Reviewed head: b13aa5b
MATERIAL_FINDINGS: false

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Test Evidence

- LevelComplete.test.tsx: names the level and counts places, Continue calls onContinue; last level says every level is finished with no Continue; "Stay on this map" / "Back to the map" call onDismiss. Red when Continue is wired to onDismiss.
- App.test.tsx: V0 loop shows the panel only after the card closes; Continue moves to level 2 (red when onContinue is a no-op, 4 tests); dismiss shows the map, returning via the timeline shows the panel again (red when dismissal is ignored); map inert under the panel (red when inert is removed).
- WorldMap.test.tsx: open pin gets data-open, done pins draw the check. Red when data-open is dropped.
- levels.test.ts: label and dot sizes updated to 14px/20px (laptop) and 12px/14px (phone); every level still fits.
- npm run verify: pass, 182 tests, after rebasing on origin/main at 7d5ab70 (#50, #51, #52).

## Story Evidence

- npx vite --port 5248, playwright-core driving local Google Chrome headless, 1280x800 and 390x844 at 2x, saved progress per level (one place done, so the done pin shows; the laptop shots hover the second pin). Real tokens and fonts from #50.
- Every era: evidence/{laptop,phone}-{ancient,medieval,early-modern,18th-19th-centuries,20th-century}.png
- Level complete: evidence/laptop-level-complete.png, evidence/phone-level-complete.png, evidence/laptop-last-level-complete.png
- Open pin: evidence/laptop-open-pin.png (the card overlay hidden in the shot so the highlighted Bhillamala pin shows).
- Motion checked in a frame with motion on (stamp ripple mid-animation); all shots use reduced motion.

## Docs Impact

- storyline.md, docs/content.md: N/A (no content or decision change).

## Size

Measured: M, prod 455 lines in 8 files (LevelComplete.css 182, WorldMap.css +132/-87, LevelComplete.tsx 59, App.tsx +29/-14, index.css +20, App.css +12/-26, WorldMap.tsx +9), tests 109 lines. source: numstat

## Worktrees

/Users/francis/world-maths/.claude/worktrees/agent-a4b5a4e2d049f493a · feat/issue-48-map-look (own, accepted; created by the launching session)
