## Supporting evidence

**Latest result, head eff7468**

### Commands
- `npm run check` -> exit 0 (`gate-pass: passed in 1s`, tree 806855e)
- `npm test` -> exit 0, `Tests  38 passed (38)`
- `npm run verify` (pre-PR gate) -> exit 0, `gate-pass: passed in 2s, recorded for tree 6e952694bb95306772164ccdbe9fe7bd210d4d59 at cac0e9f17935b952329bfe6536e064a1ca5c186b: npm run verify`. Later commits changed only docs/dev/active/issue-4 (the state folder).

### Story 1 mapping
- Integration test, map -> pin -> wrong -> 3 -> accomplished + banner: `src/App.test.tsx › plays the V0 loop: pin, wrong answer, right answer, accomplished card and banner` (new)
- A reopened done card stays accomplished (intake decision): `src/App.test.tsx › reopens a done card as accomplished` (new)
- The `accomplished` prop locks the options: `src/engine/LocationCard.test.tsx › starts accomplished with the options locked when accomplished is set` (new)
- Existing guards: `LocationCard.test.tsx` (wrong/right/close), `WorldMap.test.tsx` (done pin state)
- Browser: Playwright driving local Chrome against `npm run dev` showed "Not quite, try again." after 1. After 3 it showed the stamp, disabled options, "Correct!" and the banner. After Close the pin showed a green check with the accessible name "Alexandria (done)".

### Review record
- Plan review: skipped (user: move fast, skip reviewers unless something is critical; the plan was under 200 lines)
- Code review: skipped (same instruction). No reviewer ran on this diff.
- Gate 3: skipped (user, as on #3)

### Pre-PR gate
Not skipped: the gate ran on every push of this branch.
