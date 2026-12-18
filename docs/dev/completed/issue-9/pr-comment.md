## Supporting evidence

### Tests (head `f5ed4de`)
- Story 1 / right on the first try — `src/engine/LocationCard.test.tsx › calls onComplete once on the right pick and locks the options` (existing)
- Story 1 / right on the second try after the hint — `LocationCard.test.tsx › completes on the second try after showing the hint` — red on: hint line not rendered; red on: the first wrong option left enabled
- Story 1 / wrong twice calls `onFail` — `LocationCard.test.tsx › calls onFail after two wrong picks and locks the options` — red on: `onFail` call removed
- Story 1 / no hint still allows a second try — `LocationCard.test.tsx › allows a second try on a question without a hint` — red on: a hint-less first wrong pick goes straight to failed (`expected 'No tries left.' to be 'Not quite, try again.'`)
- V0 loop guard — `src/App.test.tsx › plays the V0 loop` (existing) still passes with the hinted placeholder level; `src/content/levels/levels.test.ts` validates the new `hint`

### Commands (verify subagent, head `f5ed4de`, tree `d0a4309`)
- `npm run check` — pass (tsc -b, oxlint)
- `npm test` — pass, 6 files, 40 tests
- `npm run verify` — pass (check + test + build)
Later commits on the branch touch only the state folder in `docs/dev`.

### Story evidence
`npm run dev`, with Playwright driving local Chrome headless: open the app, click the Alexandria pin, pick "1", then "2"; Close; reopen; pick "1", then "3".
- After "1": status "Not quite, try again.", "Hint: Spell it out slowly: s-t-r-a-w-b-e-r-r-y.", "1" disabled
- After "2": "No tries left.", hint gone, all four options disabled
- Reopened, "1" then "3": "Correct!" and the Accomplished stamp

### Review record
- Plan review: skipped. CLAUDE.md skips it for changes under about 200 lines.
- Code review: one void attempt (the brief's head line wasn't a bare sha; fixed), then r1 external (codex hg), no material findings. Its one [major] finding (no red-on record for the no-hint test) was fixed by running that break and recording it. Converged at `722f8c4`; later commits are docs only.
- Findings accepted as-is: none. Deferred: none.

### Pre-PR gate
Not skipped: the gate ran on every push of this branch.
