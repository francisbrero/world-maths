# Issue #7 context

## Decisions

- Story pre-flight: none; proceed with the Goal bullets as one implicit story, no edit to the issue. decided by: default (background session, user not reachable; low stakes)
- Timeline placement: between the header and the level title, above the map. decided by: default
- "Current level" = the level on screen; it gets the highlight and aria-current. decided by: default
- Locked stops show title and period dimmed, plus "Locked". decided by: default (issue: "Locked levels show as locked")
- A level picked on the timeline is saved as the current level and survives a reload (existing progress.levelId). decided by: default
- Mouse wheel: vertical wheel scrolls the strip sideways only while it can move; at the ends the page scrolls. decided by: default
- Worktree: accepted the session's worktree, branch feat/issue-7-history-timeline from origin/main (no EnterWorktree, per the launch brief). decided by: user brief

## Gates

PR: https://github.com/francisbrero/world-maths/pull/28
Gate 3: not asked (background session); PR opened per the launch brief

GATE_B_NOT_VERIFIED (no marker)
Blockers: READY (after #5)
Nothing-left check: NOTHING_MERGED
Story pre-flight: pass — no stories (confirmed by default: implicit Story 1 from the Goal)
Gate 1: not asked (background session); requirements taken as written, size M
Tracker: no Jira line, skipped
Base: main

## Plan Review

Plan review: skipped — CLAUDE.md "Skip the plan review loop for changes under about 200 lines" (about 100 lines of TSX logic; the rest is CSS).

## Code Review

Round: 1/2
Reviewer: external (codex hg)
Reviewed head: 20fc1ddc21a70964f1e28bcc925f683abb7ee24c
MATERIAL_FINDINGS: false
- [major] [other] small wheel steps could be swallowed by scroll-behavior smooth plus scroll snap → fixed in 55bdea6: smooth scrolling and snap removed; browser check of 5 wheel steps of -40 moved the strip by exactly 200 (636 → 436)
- [major] [test] Timeline selection tests duplicate the App test → accepted: the issue asks for component tests on selection; the App test covers the wiring, the component test the component contract, both cheap
- [major] [test] no red-on record for the highlight and label-order tests → fixed (evidence): red on aria-current removed; red on levels rendered in reverse order
- [major] [test] centring test expected 150, which a browser clamps to 100 → fixed in 55bdea6: centres the middle stop, expects 50
- [major] [test] wheel test did not cover the right-hand end → fixed in 55bdea6: a positive wheel at scrollLeft == max is not cancelled; red on the right-end guard removed

Round: 2/2
Reviewer: in-model (claude-sonnet-5-5; the agent took its in-model path)
Reviewed head: 14b0f7a46616616d625aeb5c72aa13634a9c5171
prev: b76c62b635cb3b5de698d01b83af33925ced27f6
MATERIAL_FINDINGS: false
- [minor] [other] handoff.md ## Size still said 225 lines / CSS 128 → fixed: 216 / 119
Converged at: 14b0f7a46616616d625aeb5c72aa13634a9c5171

## Post-PR Review

## In-flight Re-check

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Verification

Rebased on origin/main after #25 (question rotation) and #27 (map per level) merged: App.test.tsx conflict resolved by keeping both the map-per-level test and the timeline test; App.tsx merged cleanly (Timeline + goTo, WorldMap key={level.id}, failedIds/onFail rotation all kept); Timeline.test.tsx fixture given `failed: {}` for the new required Progress field. npm run verify: pass (95 tests).

After rebase on origin/main (55fa7e6): gate-pass: passed in 4s, recorded for tree f9f0305d836593cbc4406017ea8c0d228b8a1a1f at 55fa7e67d3acd90bce8e258bf27d0132e48fe5ef: npm run verify

## Test Evidence

- Story 1, selecting a completed level switches to it — src/engine/Timeline.test.tsx "selecting a completed level calls onSelect with its index"; src/App.test.tsx "the timeline goes back to a completed level and keeps locked levels locked" — pass; red on: onClick no longer calls onSelect (both fail)
- Story 1, a locked level can't be selected — Timeline.test.tsx "a locked level is disabled and cannot be selected"; same App test — pass; red on: `disabled={false}` (both fail)
- Story 1, current level highlighted — Timeline.test.tsx "highlights the current level" — pass; red on: aria-current removed
- Story 1, current level scrolled into view — Timeline.test.tsx "scrolls the current stop to the middle of the timeline" (middle stop of three, expects 50) — pass; red on: scrollLeft assignment removed
- Story 1, mouse wheel scrolls sideways — Timeline.test.tsx "turns a vertical mouse wheel into a sideways scroll while the timeline can move" (lets go at both ends) — pass; red on: preventDefault and scroll removed; red on: right-end guard removed
- Stops in order with title and period — Timeline.test.tsx "shows one stop per level, in order, with its title, period and state" — pass; red on: levels rendered in reverse order
- Existing V0/V1 loop tests in App.test.tsx unchanged and passing (Next level now goes through goTo).
- No test over the 2 s budget (whole suite 1.7 s).

## Story Evidence

- Story 1 — `npx vite --port 5187`, playwright-core driving local Google Chrome headless, at 1280x800 (laptop) and 390x844 (phone): start (level 2 disabled, "Locked"); Alexandria → "3" → Close → Next level (heading "Placeholder level 2"); click the timeline stop "Placeholder level, Lorem ipsum (done)" → heading "Placeholder level", Alexandria pin done. Re-shot after rebasing on origin/main, so the timeline also shows the Ancient level (03-ancient.json, locked). At phone width the three stops overflow and the strip scrolls. Screenshots: evidence/{laptop,phone}-{1-start,2-level-2,3-back-to-level-1}.png
- Overflow, scroll into view and mouse wheel — four extra placeholder levels added locally for the check only (not committed), progress set to levels 1-5 done and level 6 current: phone strip scrollWidth 960, clientWidth 324, scrollLeft 636 (the end: level 6 in view); five mouse.wheel(0, -40) steps took scrollLeft from 636 to 436 (each step kept), then mouse.wheel(0, -400) to 36, page scrollY 0; laptop scrollWidth 1080, clientWidth 888, scrollLeft 192. Screenshots: evidence/phone-4-many-levels-current-in-view.png, phone-5-after-mouse-wheel.png, laptop-4-many-levels.png
- Touch scrolling: not driven by a real touch device; it comes from `overflow-x: auto` (computed value checked in Chrome).

## Docs Impact

- storyline.md — N/A: V1 already lists the timeline; no decision changes
- docs/content.md — N/A: no content format change (the timeline reads the existing title and period)
- AGENTS.md, REVIEW.md — N/A: no rule or command changes

## Size

Estimate: M (about 220 prod lines, mostly CSS)
Measured: M — prod 216 lines after review fixes (Timeline.css 119, Timeline.tsx 90, App.tsx 7), 3 prod files; tests 121 (Timeline.test.tsx 97, App.test.tsx 24)
source: numstat

## Worktrees

/Users/francis/world-maths/.claude/worktrees/agent-a10ee4c983f037b87 · feat/issue-7-history-timeline · PR #28 (own, accepted; created by the launching session, not removed by this run)

## Implementation Summary

### What changed and why

- src/engine/Timeline.tsx — new component: one stop per level with title, period, state (done/open/locked); unlocked stops call onSelect(index), locked ones are disabled; the current stop gets aria-current and is centred by setting the strip's scrollLeft; a non-passive wheel listener turns a vertical wheel sideways while the strip can move
- src/engine/Timeline.css — horizontal strip with overflow-x auto (no smooth scrolling or snap, so wheel steps are never swallowed), a connecting line, dots coloured by state, highlight on the current stop, centred when the stops fit
- src/App.tsx — renders the Timeline under the header; goNext becomes goTo(index) shared by Next level and the timeline
- src/engine/Timeline.test.tsx, src/App.test.tsx — tests listed under ## Test Evidence

### Review findings accepted as-is

- r1 [major] selection tests at both the component and App level: kept; the issue asks for component tests, the App test covers the wiring

### Unresolved / deferred findings
