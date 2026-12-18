# Context: issue #3

## Decisions

- Merge PR #15 directly once open (user, 2026-12-18)
- Skip all further reviews (plan, code, post-PR) and move fast; open the PR without Gate 3 (user, 2026-12-18)

- Plan approved, frozen (user, 2026-12-18). Assumed defaults: parent keys the card by geography id; no Escape key or focus trap

- Add a user story to issue #3 now (user, 2026-12-18)
- Component only: App.tsx untouched; the map pin (#2 or later) opens the card. Story evidence through component tests, not the running app (user, 2026-12-18)
- After the right answer: show a short "Correct!" message and disable the option buttons so onComplete fires exactly once; card stays open until closed (user, 2026-12-18)
- Requirements confirmed: takes a geography; shows card title, date, history paragraphs and the first question with one button per option; any wrong pick incl. "I don't know" shows "not right, try again" and allows another pick; a Close button calls onClose; size S (user, 2026-12-18)

## Gates

Blockers: READY (after #1)
Nothing-left check: NOTHING_MERGED
Story pre-flight: gap (resolved) — issue had no stories; user chose to add one; Story 1 "Answer a location card" added to issue #3 with all 3 criteria tagged; spec-sections.sh: RESULT pass
Gate 1: asked (Gate B not verified); all four answers below
GATE_B_NOT_VERIFIED (no marker)
Tracker: GitHub; no Jira line, step 8 skipped
Gate 3: skipped — user asked to skip reviews and move fast; open the PR (user, 2026-12-18)
Simplify: by hand on src/engine/LocationCard.tsx, LocationCard.css, LocationCard.test.tsx: removed a redundant 'status === right' guard (disabled buttons already stop picks); stale words 0/0
  mirror: 5 hits: git grep -n -w LocationCard -- . ':!docs/dev/active'
  PLAN_GREPS 1 greps; mirror 5 hits; stale 0 hits
  (the 5 mirror hits are the new files themselves: no other site)
  check: npm run check → exit 0, gate-pass: passed in 0s, recorded for tree 8a7e7123cb029bdc62db1f9f9031ad31a0606f8f at 888e74eed93389aed4347793f9499af5b4a28772: npm run check
Build: done 2026-12-18T20:51:03.170Z 55ac19e732b40d4f8ce3e101ba1743d1a046c1c7
  full gate: gate-pass: passed in 2s, recorded for tree 0826f10a2d9bd8e637c14138c616f1a328d1a7fe at 55ac19e732b40d4f8ce3e101ba1743d1a046c1c7: npm run verify
  test: npm test → exit 0, Tests  22 passed (22), gate-pass: passed in 1s, recorded for tree 8a7e7123cb029bdc62db1f9f9031ad31a0606f8f at 888e74eed93389aed4347793f9499af5b4a28772: npm test

## Plan Review

Skipped per CLAUDE.md: change under ~200 lines (estimate ~70 prod lines). plan-greps.sh: PLAN_GREPS 1 greps; mirror 0 hits; stale 0 hits

## Code Review

Round: void (target-mismatch: handoff Head: line was not a literal sha)

### Round 1
Round: 1/2
Reviewer: external (codex hg)
Reviewed head: ae7d5b0cff1b4953e47eb9c96d92cfb926fb3564
MATERIAL_FINDINGS: false
1. [major] [test] Test Evidence lists passes only, no deliberate breaks → fixed: failure injection run and recorded under ## Test Evidence (no code change)
2. [major] [test] fixture has one question; a card showing the wrong question would pass → fixed in a9f8e72004593a69a9528d63b3ff2c5d9db97a8a (second question in the fixture; asserts Prompt B and its option are absent)
Converged at: ae7d5b0cff1b4953e47eb9c96d92cfb926fb3564 (external; the test-only fix after it is covered by the post-PR review)
Marker: <!-- harness-review: head=ae7d5b0cff1b4953e47eb9c96d92cfb926fb3564 reviewer=external codex=hg -->

## Post-PR Review

## In-flight Re-check

## CI Green Gate

PR: https://github.com/francisbrero/world-maths/pull/15
Required checks: none (no CI); local pre-PR gate passed on push

## Post-PR Review (record)

skipped — user asked to skip all further reviews (2026-12-18)

## Test Evidence

Story 1, src/engine/LocationCard.test.tsx (npx vitest run src/engine/LocationCard.test.tsx --reporter=verbose → 4 passed):
- shows the card and one button per option: dialog named by title, date, both history paragraphs, prompt, 4 option buttons (38ms)
- shows feedback on a wrong pick and allows another pick: status text "Not quite, try again.", onComplete not called, then right pick calls onComplete('geo-a') (22ms)
- calls onComplete once on the right pick and locks the options: two clicks → called once with 'geo-a', status "Correct!", all options disabled (15ms)
- calls onClose from the Close button: onClose called once (6ms)
No test over the 2s budget. Gap: none.
Failure injection (each break applied to LocationCard.tsx, tests run, file restored; git diff empty after):
- wrong treated as right: exit 1; failing: FAIL  src/engine/LocationCard.test.tsx > LocationCard > shows feedback on a wrong pick and allows another pick | FAIL  src/engine/LocationCard.test.tsx > LocationCard > calls onComplete once on the right pick and locks the options
- options never locked: exit 1; failing: FAIL  src/engine/LocationCard.test.tsx > LocationCard > calls onComplete once on the right pick and locks the options
- last question shown: exit 1; failing: FAIL  src/engine/LocationCard.test.tsx > LocationCard > shows the card and one button per option | FAIL  src/engine/LocationCard.test.tsx > LocationCard > shows feedback on a wrong pick and allows another pick | FAIL  src/engine/LocationCard.test.tsx > LocationCard > calls onComplete once on the right pick and locks the options
- Close does nothing: exit 1; failing: FAIL  src/engine/LocationCard.test.tsx > LocationCard > calls onClose from the Close button
After review fix a9f8e72004593a69a9528d63b3ff2c5d9db97a8a: test 1 also asserts the second question (Prompt B) is not rendered.

## Story Evidence

Story 1 — npx vitest run src/engine/LocationCard.test.tsx — caller: LocationCard rendered through Testing Library in jsdom, clicked with user-event (the component is the entry point; not wired into App per Gate 1) — observed: 4 passed; wrong pick shows feedback and allows another pick, right pick calls onComplete once, Close calls onClose. In-browser check deferred to the map wiring (#2), by the Gate 1 decision.

## Docs Impact

storyline.md — N/A: no decision changes
AGENTS.md, README.md — N/A: no doc describes engine components

## Verification

HEAD ae6d7cc619a687df3e14fd62cd1835ec26af0e4e (verify subagent, edited nothing)
CHECK: pass — gate-pass: passed in 0s, recorded for tree ca8bc10031c985c8fa1ab0a5eca4956fc151b6e8 at ae6d7cc619a687df3e14fd62cd1835ec26af0e4e: npm run check
TEST: pass — Tests 22 passed (22) — gate-pass: passed in 1s, recorded for tree ca8bc10031c985c8fa1ab0a5eca4956fc151b6e8 at ae6d7cc619a687df3e14fd62cd1835ec26af0e4e: npm test
PRE_PR: pass — built in 79ms — gate-pass: passed in 2s, not recorded (the working tree was not clean, or changed during the run): npm run verify

## Size

P4 re-measure: S — 86 prod lines, 2 prod files (code unchanged since P3; review fix touched tests only)

Measured (pr-size.sh main, source: numstat): S — 86 prod lines (LocationCard.tsx 61, LocationCard.css 25), 2 prod files; tests 66 lines and the state folder listed beside
Estimate: S (~120 prod lines, 1–2 prod files: src/engine/LocationCard.tsx and its CSS; tests listed beside)

## Worktrees

/Users/francis/world-maths/.claude/worktrees/issue-3-location-card · feat/issue-3-location-card · PR #15 (own, created)

## Implementation Summary

### What changed and why

- src/engine/LocationCard.tsx: new component; renders a geography's card and first question, checks picks with checkAnswer, wrong → "Not quite, try again.", right → "Correct!", options disabled, onComplete(id) once; Close → onClose
- src/engine/LocationCard.css: card layout
- src/engine/LocationCard.test.tsx: 4 component tests for Story 1
- docs/dev/active/issue-3/: state folder (committed, as issue-1's was)

### Review findings accepted as-is

none (both round-1 findings fixed)

### Unresolved / deferred findings
