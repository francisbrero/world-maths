# Context — issue #4

## Decisions

- Move fast: skip the plan and code reviewers unless something is critical (user, 2026-12-18)
- Add a user story to issue #4 now (user, 2026-12-18)
- Banner appears when every geography of the level is done ("level complete"), not per location (user, 2026-12-18)
- A reopened done card stays accomplished: LocationCard gets an accomplished prop; App holds done ids in memory, no persistence (#5) (user, 2026-12-18)
- Requirements confirmed as written, size S (user, 2026-12-18)
- Plan approved, frozen (user, 2026-12-18). Assumed defaults: card opens as a centered overlay; banner text 'Level complete! You finished <level title>.'

## Gates

Blockers: READY (after #2, #3)
Nothing-left check: NOTHING_MERGED
Base: main (issue-base.sh); worktree reset to origin/main d4423ba (local main was behind, missing #18)
Story pre-flight: gap (resolved) — no stories; user chose to add one; Story 1 "Play the V0 loop" added to issue #4 with all 3 criteria tagged; spec-sections.sh: RESULT pass
Gate 1: asked (Gate B not verified); 4 answers in ## Decisions
Tracker: GitHub; no Jira line, step 8 skipped
GATE_B_NOT_VERIFIED (no marker)

## Plan Review

Skipped: user asked to skip reviewers unless something is critical; plan under 200 lines (CLAUDE.md). The external reviewer never saw this plan.

## Code Review

## Post-PR Review

## In-flight Re-check

## CI Green Gate

## Test Evidence

- Story 1 / criterion 1 (integration test drives the loop) — src/App.test.tsx "plays the V0 loop: pin, wrong answer, right answer, accomplished card and banner": clicks the pin, picks a wrong option ("Not quite, try again.", no stamp, no banner), picks the right one (Accomplished stamp, pin "Alexandria (done)", alert "Level complete!") — npx vitest run — pass
- Story 1 (reopen stays accomplished, Gate 1 decision) — src/App.test.tsx "reopens a done card as accomplished" — pass
- LocationCard accomplished prop — src/engine/LocationCard.test.tsx "starts accomplished with the options locked when accomplished is set" — pass
- Durations: all new tests well under the 2 s budget (8 tests in 927 ms)
- Gap: animations are not asserted (jsdom runs no CSS); seen in the browser instead

## Story Evidence

- Story 1 — npm run dev (port 5174), Playwright driving local Google Chrome headless: open http://localhost:5174/, click pin "Alexandria", click "1", click "3", Close — caller: the app in the browser (dev server) — observed: "Not quite, try again." after "1"; after "3" the card shows the rotated ACCOMPLISHED stamp, options disabled, "Correct!", banner "Level complete! You finished Placeholder level."; after Close the pin shows a green check, label "Alexandria (done)". Screenshots: docs/dev/active/issue-4/evidence/{2-wrong,3-accomplished,4-done-pin}.png

## Docs Impact

- storyline.md — N/A: V0 description already matches; decisions table unchanged (banner/reopen are V0 details, not a changed row)
- AGENTS.md — N/A: no layout or command change

## Size

Estimate: S (~100-150 prod lines, App.tsx, App.css, LocationCard.tsx, LocationCard.css)

## Worktrees

- /Users/francis/world-maths/.claude/worktrees/issue-4-v0-loop · feat/issue-4-v0-loop · PR #? (own, created)

## Implementation Summary

### What changed and why

- src/App.tsx — holds openId and doneIds; shows level title and period; WorldMap gets doneIds and opens the card; card renders in an overlay keyed by id with accomplished; banner when every geography is done (user: level complete)
- src/App.css — period spacing, banner (slide-in), overlay
- src/engine/LocationCard.tsx — accomplished prop sets the initial status; data-state and an "Accomplished" stamp when right
- src/engine/LocationCard.css — card background/shadow for the overlay, stamp with a CSS keyframe, reduced-motion off switch
- src/App.test.tsx, src/engine/LocationCard.test.tsx — loop, reopen and accomplished-prop tests

### Review findings accepted as-is

### Unresolved / deferred findings
