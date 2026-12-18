# Handoff → REVIEW   (from P3, 2026-12-18T20:51:03.188Z, HEAD 55ac19e732b40d4f8ce3e101ba1743d1a046c1c7 + this state commit)
## Target
Worktree: /Users/francis/world-maths/.claude/worktrees/issue-3-location-card
Head: (the commit that adds this handoff; code unchanged since 55ac19e732b40d4f8ce3e101ba1743d1a046c1c7)
Base: main
Pending tasks: none
## Read first
Intent: a LocationCard React component (src/engine/) that shows a geography's card and first question, gives "Not quite, try again." on a wrong pick and lets the player pick again, and on the right pick shows "Correct!", disables options and calls onComplete(id) once. Close calls onClose. Not wired into App (Gate 1).
Files: src/engine/LocationCard.tsx, src/engine/LocationCard.css, src/engine/LocationCard.test.tsx
## Settled
All decisions in /Users/francis/world-maths/.claude/worktrees/issue-3-location-card/docs/dev/active/issue-3/context.md ## Decisions (component only; "Correct!" + lock; parent keys by geography id; no Escape/focus trap)
## Done and verified
check: gate-pass: passed in 0s, recorded for tree 8a7e7123cb029bdc62db1f9f9031ad31a0606f8f at 888e74eed93389aed4347793f9499af5b4a28772: npm run check
test: gate-pass: passed in 1s, recorded for tree 8a7e7123cb029bdc62db1f9f9031ad31a0606f8f at 888e74eed93389aed4347793f9499af5b4a28772: npm test
full gate: gate-pass: passed in 2s, recorded for tree 0826f10a2d9bd8e637c14138c616f1a328d1a7fe at 55ac19e732b40d4f8ce3e101ba1743d1a046c1c7: npm run verify
(the state-folder commits after these change only docs/dev/active/issue-3)
## Open
Look hardest at: engine hard-coding any content (REVIEW.md #1), the right/wrong answer logic (#3), scope (#7)
## Do not
Flag missing App wiring, two tries/hints (V2), animation/banner (#4), Escape key/focus trap (assumed defaults)
## Size
S — 86 prod lines, 2 prod files
## Evidence
### Test Evidence
Story 1, src/engine/LocationCard.test.tsx (npx vitest run src/engine/LocationCard.test.tsx --reporter=verbose → 4 passed):
- shows the card and one button per option: dialog named by title, date, both history paragraphs, prompt, 4 option buttons (38ms)
- shows feedback on a wrong pick and allows another pick: status text "Not quite, try again.", onComplete not called, then right pick calls onComplete('geo-a') (22ms)
- calls onComplete once on the right pick and locks the options: two clicks → called once with 'geo-a', status "Correct!", all options disabled (15ms)
- calls onClose from the Close button: onClose called once (6ms)
No test over the 2s budget. Gap: none.
### Story Evidence
Story 1 — npx vitest run src/engine/LocationCard.test.tsx — caller: LocationCard rendered through Testing Library in jsdom, clicked with user-event (the component is the entry point; not wired into App per Gate 1) — observed: 4 passed; wrong pick shows feedback and allows another pick, right pick calls onComplete once, Close calls onClose. In-browser check deferred to the map wiring (#2), by the Gate 1 decision.
### Docs Impact
storyline.md — N/A: no decision changes
AGENTS.md, README.md — N/A: no doc describes engine components
