# Handoff → REVIEW   (from P3, 2026-12-18T22:27Z, HEAD c04fde1)
## Target
Worktree: /Users/francis/world-maths/.claude/worktrees/issue-9-two-tries-hint
Head: c04fde1a311ad1c078a09dc6899e691d19653d7f (plus the docs commit recording Build: done)
Base: main
Pending tasks: none
## Read first
Intent: LocationCard gives two tries. First wrong pick disables that option and shows "Hint: <question.hint>" under "Not quite, try again."; second wrong pick shows "No tries left.", locks options, calls optional onFail(questionId). Placeholder question gets a hint. App.tsx untouched; #10 wires onFail.
Files: src/engine/LocationCard.tsx, src/engine/LocationCard.test.tsx, src/engine/LocationCard.css, src/content/levels/01-placeholder.json
## Settled
All of context.md ## Decisions (user: build now despite V1 open, Story 1, scope S, plan approved; defaults listed in plan.md ## Decisions)
## Done and verified
Build commits on feat/issue-9-two-tries-hint; check: gate-pass: passed in 0s, recorded for tree e5cc5bc9ebbbae80d3d09eef25eff95f40c804c4 at e39bcc8a086ec042c895b4f44df347c8a2014b57: npm run check
test: gate-pass: passed in 1s, recorded for tree e5cc5bc9ebbbae80d3d09eef25eff95f40c804c4 at e39bcc8a086ec042c895b4f44df347c8a2014b57: npm test
pre-PR: gate-pass: passed in 2s, recorded for tree d0e32f758aef0f3d31c60a193afa9b7db3c931d3 at c04fde1a311ad1c078a09dc6899e691d19653d7f: npm run verify
## Open
Look hardest at the pick() state transitions and the disabled rule
## Do not
Flag App.tsx not wiring onFail (deliberate, #10); flag V2-before-V1 (user decision)
## Size
S — 31 prod lines, 3 prod files
## Evidence
### Test Evidence
- Story 1 / criterion 1, right on the first try — src/engine/LocationCard.test.tsx "calls onComplete once on the right pick and locks the options" (existing) — onComplete('geo-a') once, "Correct!" — npx vitest run src/engine/LocationCard.test.tsx — pass
- Story 1 / criterion 1, right on the second try after the hint — "completes on the second try after showing the hint" — status "Not quite, try again.", "Hint: Hint A" shown, 'pass' disabled, then 'z' → onComplete('geo-a'), onFail not called — pass (21ms); red on: hint line not rendered; red on: first wrong option not disabled
- Story 1 / criterion 1, wrong twice calls onFail — "calls onFail after two wrong picks and locks the options" — onFail('q-a') once, onComplete not called, "No tries left.", all options disabled, hint gone — pass (17ms); red on: onFail call removed
- Story 1 / criterion 2, no hint still allows a second try — "allows a second try on a question without a hint" — no "Hint:" text, 'z' enabled, then onComplete — pass (17ms)
- V0 loop guard — src/App.test.tsx "plays the V0 loop" still passes with the hinted placeholder level; src/content/levels/levels.test.ts validates the JSON with the new hint — pass
- Story 1 / criterion 3 — npm run verify — at the end of P3
- No new test over the 2 s budget.
### Story Evidence
- Story 1 — npm run dev --port 5179, Playwright (playwright-core) driving local Google Chrome headless: open http://localhost:5179/, click pin "Alexandria", click "1"; click "2"; Close; click the pin; click "1", click "3" — caller: the app in the browser (dev server) — observed: after "1": status "Not quite, try again.", "Hint: Spell it out slowly: s-t-r-a-w-b-e-r-r-y.", "1" disabled; after "2": "No tries left.", hint gone, all four options disabled; reopened card, "1" then "3": "Correct!" and the Accomplished stamp. Screenshots: docs/dev/active/issue-9/evidence/{1-hint,2-no-tries-left,3-right-on-second-try}.png
### Docs Impact
- storyline.md — N/A: decision 6 already says V2 gives two tries with a hint after the first wrong one; nothing changes
- AGENTS.md, REVIEW.md — N/A: no rule or command changes
