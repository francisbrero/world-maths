# Issue #9 context

## Decisions

- Plan approval for #9 (plan.md with its assumed defaults) → Approve; plan frozen. decided by: user (2026-12-18)
- #9 is V2 while V1 (#5, #6, #7) is still open; build now? → Build #9 now; the PR notes the version-order exception. decided by: user (2026-12-18)
- The issue declared no stories; add them? → Add stories now (Story 1 added to issue #9). decided by: user (2026-12-18)
- Requirements and size S confirmed? → Confirmed, size S. decided by: user (2026-12-18)
- After the second wrong answer, what does the card show? → The options lock and the status reads that the tries are used up; the card stays open until closed (closing and reopening remounts it, so the two tries start over until #10 adds rotation). Clearly right for an interim step, and #10 replaces it. decided by: default
- On the second try, can the player pick the option they already got wrong? → No: that option is disabled after the first wrong pick, so the second try is a real one. Low stakes, easy to reverse. decided by: default
- Is `onFail` required? → Optional prop; App.tsx is left alone (PR #20 rewrites it) and #10 wires it. decided by: default
## Gates

GATE_B_NOT_VERIFIED (no marker)
Story pre-flight: gap (resolved) — the issue declared no stories; Story 1 added to issue #9 with the three criteria tied to it; spec-sections.sh: RESULT pass
Gate 1: asked (user, 2026-12-18): build now, add stories, scope and size S confirmed
Tracker: no Jira line, skipped
Nothing-left check: NOTHING_MERGED
Blockers: READY (after #4)
Base: main

## Plan Review

Plan review: skipped — CLAUDE.md "Skip the plan review loop for changes under about 200 lines" (estimate ~30 prod lines). plan-greps.sh: PLAN_GREPS 1 greps; mirror 15 hits; stale 0 hits.
Deferral comment posted on #10: https://github.com/francisbrero/world-maths/issues/10#issuecomment-7854666074
## Code Review

## Post-PR Review

## In-flight Re-check

## CI Green Gate

## Test Evidence

- Story 1 / criterion 1, right on the first try — src/engine/LocationCard.test.tsx "calls onComplete once on the right pick and locks the options" (existing) — onComplete('geo-a') once, "Correct!" — npx vitest run src/engine/LocationCard.test.tsx — pass
- Story 1 / criterion 1, right on the second try after the hint — "completes on the second try after showing the hint" — status "Not quite, try again.", "Hint: Hint A" shown, 'pass' disabled, then 'z' → onComplete('geo-a'), onFail not called — pass (21ms); red on: hint line not rendered; red on: first wrong option not disabled
- Story 1 / criterion 1, wrong twice calls onFail — "calls onFail after two wrong picks and locks the options" — onFail('q-a') once, onComplete not called, "No tries left.", all options disabled, hint gone — pass (17ms); red on: onFail call removed
- Story 1 / criterion 2, no hint still allows a second try — "allows a second try on a question without a hint" — no "Hint:" text, 'z' enabled, then onComplete — pass (17ms)
- V0 loop guard — src/App.test.tsx "plays the V0 loop" still passes with the hinted placeholder level; src/content/levels/levels.test.ts validates the JSON with the new hint — pass
- Story 1 / criterion 3 — npm run verify — at the end of P3
- No new test over the 2 s budget.
## Story Evidence

- Story 1 — npm run dev --port 5179, Playwright (playwright-core) driving local Google Chrome headless: open http://localhost:5179/, click pin "Alexandria", click "1"; click "2"; Close; click the pin; click "1", click "3" — caller: the app in the browser (dev server) — observed: after "1": status "Not quite, try again.", "Hint: Spell it out slowly: s-t-r-a-w-b-e-r-r-y.", "1" disabled; after "2": "No tries left.", hint gone, all four options disabled; reopened card, "1" then "3": "Correct!" and the Accomplished stamp. Screenshots: docs/dev/active/issue-9/evidence/{1-hint,2-no-tries-left,3-right-on-second-try}.png
## Docs Impact

- storyline.md — N/A: decision 6 already says V2 gives two tries with a hint after the first wrong one; nothing changes
- AGENTS.md, REVIEW.md — N/A: no rule or command changes
## Size

Estimate: S (about 40 prod lines in LocationCard.tsx and the placeholder level JSON; component tests on top)
## Worktrees

/Users/francis/world-maths/.claude/worktrees/issue-9-two-tries-hint · feat/issue-9-two-tries-hint · (own, created)

## Implementation Summary

### What changed and why

- src/engine/LocationCard.tsx — two tries: `wrongPick` state disables the first wrong option and shows `Hint: <question.hint>` under the status; a second wrong pick sets status 'failed' ("No tries left."), locks the options and calls the new optional `onFail(questionId)`
- src/engine/LocationCard.css — italic `.location-card__hint`
- src/content/levels/01-placeholder.json — placeholder hint on strawberry-rs
- src/engine/LocationCard.test.tsx — fixture hint; reworked the wrong-then-right test into "completes on the second try after showing the hint"; added "calls onFail after two wrong picks…" and "allows a second try on a question without a hint"
### Review findings accepted as-is

### Unresolved / deferred findings
