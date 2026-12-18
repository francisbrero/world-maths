# Issue #9 context

## Decisions

- Kept mirror site: src/App.tsx (LocationCard caller) — onFail is optional and App is left alone (PR #20 rewrites it); #10 wires it, per the approved plan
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
Gate 3: Open the PR (user, 2026-12-18)
PR: https://github.com/francisbrero/world-maths/pull/22
Supporting comment: https://github.com/francisbrero/world-maths/pull/22#issuecomment-7855235809
Build: done 2026-12-18T22:27Z c04fde1a311ad1c078a09dc6899e691d19653d7f
Pre-PR gate: gate-pass: passed in 2s, recorded for tree d0e32f758aef0f3d31c60a193afa9b7db3c931d3 at c04fde1a311ad1c078a09dc6899e691d19653d7f: npm run verify
Simplify: by hand on src/engine/LocationCard.tsx, LocationCard.css, 01-placeholder.json, LocationCard.test.tsx: wrongPicks list → single wrongPick (the second wrong pick locks everything, so a list was never needed); stale words 0/0
  mirror: 19 hits: git grep -n -w onComplete -- src
  PLAN_GREPS 1 greps; mirror 19 hits; stale 0 hits
  check: npm run check → exit 0, gate-pass: passed in 0s, recorded for tree e5cc5bc9ebbbae80d3d09eef25eff95f40c804c4 at e39bcc8a086ec042c895b4f44df347c8a2014b57: npm run check
  test: npm test → exit 0, Tests  40 passed (40), gate-pass: passed in 1s, recorded for tree e5cc5bc9ebbbae80d3d09eef25eff95f40c804c4 at e39bcc8a086ec042c895b4f44df347c8a2014b57: npm test
Nothing-left check: NOTHING_MERGED
Blockers: READY (after #4)
Base: main

## Plan Review

Plan review: skipped — CLAUDE.md "Skip the plan review loop for changes under about 200 lines" (estimate ~30 prod lines). plan-greps.sh: PLAN_GREPS 1 greps; mirror 15 hits; stale 0 hits.
Deferral comment posted on #10: https://github.com/francisbrero/world-maths/issues/10#issuecomment-7854666074
## Code Review

Round: void (target-mismatch: handoff Head line was not a bare sha; fixed to 722f8c408b7e543934f315c9ffd5338cfa7064b2)
Round: 1/2
Reviewer: external (codex hg)
Reviewed head: 722f8c408b7e543934f315c9ffd5338cfa7064b2
MATERIAL_FINDINGS: false
- [major] [test] no red-on record for "allows a second try on a question without a hint" → fixed: mutant run and recorded in ## Test Evidence (evidence only, no code change)
Converged at: 722f8c408b7e543934f315c9ffd5338cfa7064b2
Marker: <!-- harness-review: head=722f8c408b7e543934f315c9ffd5338cfa7064b2 reviewer=external codex=hg -->
## Post-PR Review

Round: 1/2 (Sonnet hop returned fallback-needed (no-anchor): Codex had no code to anchor on, as the commits since prev are docs only; respawned on Opus)
Reviewer: in-model (claude-opus-5-5, no-anchor)
Reviewed head: a29263c639e7c3aa113c17b768613a037703c691
prev: 722f8c408b7e543934f315c9ffd5338cfa7064b2
MATERIAL_FINDINGS: false
- [minor] [below-bar] hint line sits outside role="status", so screen readers don't announce it → accepted: below the review bar (accessibility polish is outside "a broken play loop, wrong maths, wrong history")
Converged at: a29263c639e7c3aa113c17b768613a037703c691 (in-model; the code itself was reviewed by Codex at 722f8c408b7e543934f315c9ffd5338cfa7064b2)
Marker: <!-- harness-review: head=a29263c639e7c3aa113c17b768613a037703c691 reviewer=in-model reason=claude-opus-5-5, no-anchor -->
## In-flight Re-check

## CI Green Gate

Round: 1/3 — required-checks.sh --wait 22 → "MISSING none / REQUIRED: pending none" (exit 1) after the 9-minute wait. The profile's only required-check row is the literal `none` (no CI), which the script reads as a check name. Optional checks: Vercel pass, Vercel Preview Comments pass.
Gate satisfied per CLAUDE.md "No CI yet … the local pre-PR gate (npm run verify) is the gate. Report the PR as done once it is open and verify passed": verify passed on f5ed4de (tree d0a4309); later commits are docs only.
Mergeable: MERGEABLE / CLEAN
## Verification

Verify subagent on f5ed4de8962250fc8e030bec26516d7eb8ae7620 (edited nothing: HEAD unchanged, tree clean)
- CHECK: pass — gate-pass: passed in 1s, recorded for tree d0a4309711ebe3fc1ac5ca2602e409ebfe369ecf at f5ed4de8962250fc8e030bec26516d7eb8ae7620: npm run check
- TEST: pass — Tests  40 passed (40) — gate-pass: passed in 1s, recorded for tree d0a4309711ebe3fc1ac5ca2602e409ebfe369ecf at f5ed4de8962250fc8e030bec26516d7eb8ae7620: npm test
- PRE_PR: pass — gate-pass: passed in 2s, recorded for tree d0a4309711ebe3fc1ac5ca2602e409ebfe369ecf at f5ed4de8962250fc8e030bec26516d7eb8ae7620: npm run verify

## Test Evidence

- Story 1 / criterion 1, right on the first try — src/engine/LocationCard.test.tsx "calls onComplete once on the right pick and locks the options" (existing) — onComplete('geo-a') once, "Correct!" — npx vitest run src/engine/LocationCard.test.tsx — pass
- Story 1 / criterion 1, right on the second try after the hint — "completes on the second try after showing the hint" — status "Not quite, try again.", "Hint: Hint A" shown, 'pass' disabled, then 'z' → onComplete('geo-a'), onFail not called — pass (21ms); red on: hint line not rendered; red on: first wrong option not disabled
- Story 1 / criterion 1, wrong twice calls onFail — "calls onFail after two wrong picks and locks the options" — onFail('q-a') once, onComplete not called, "No tries left.", all options disabled, hint gone — pass (17ms); red on: onFail call removed
- Story 1 / criterion 2, no hint still allows a second try — "allows a second try on a question without a hint" — no "Hint:" text, 'z' enabled, then onComplete — pass (17ms); red on: hint-less first wrong pick goes straight to failed (`wrongPick === null && question.hint`) → AssertionError: expected 'No tries left.' to be 'Not quite, try again.'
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
Measured: S — prod 31 lines (LocationCard.tsx 24, LocationCard.css 4, 01-placeholder.json 3), 3 prod files; test LocationCard.test.tsx 49; docs: state folder
source: numstat
67	0	docs/dev/active/issue-9/context.md
1	0	docs/dev/active/issue-9/deferral-10.md
1	0	docs/dev/active/issue-9/digest.md
-	-	docs/dev/active/issue-9/evidence/1-hint.png
-	-	docs/dev/active/issue-9/evidence/2-no-tries-left.png
-	-	docs/dev/active/issue-9/evidence/3-right-on-second-try.png
9	0	docs/dev/active/issue-9/gate.md
18	0	docs/dev/active/issue-9/handoff.md
31	0	docs/dev/active/issue-9/issue-body.txt
1	0	docs/dev/active/issue-9/issue.json
39	0	docs/dev/active/issue-9/issue.md
87	0	docs/dev/active/issue-9/plan.md
11	0	docs/dev/active/issue-9/tasks.md
2	1	src/content/levels/01-placeholder.json
4	0	src/engine/LocationCard.css
41	8	src/engine/LocationCard.test.tsx
20	4	src/engine/LocationCard.tsxP4 re-measure: S — 31 prod lines, 3 prod files (unchanged from P3; estimate S)

## Worktrees

/Users/francis/world-maths/.claude/worktrees/issue-9-two-tries-hint · feat/issue-9-two-tries-hint · PR #22 (own, created)

## Implementation Summary

### What changed and why

- src/engine/LocationCard.tsx — two tries: `wrongPick` state disables the first wrong option and shows `Hint: <question.hint>` under the status; a second wrong pick sets status 'failed' ("No tries left."), locks the options and calls the new optional `onFail(questionId)`
- src/engine/LocationCard.css — italic `.location-card__hint`
- src/content/levels/01-placeholder.json — placeholder hint on strawberry-rs
- src/engine/LocationCard.test.tsx — fixture hint; reworked the wrong-then-right test into "completes on the second try after showing the hint"; added "calls onFail after two wrong picks…" and "allows a second try on a question without a hint"
### Review findings accepted as-is

### Unresolved / deferred findings
