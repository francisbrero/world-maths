## Summary

Closes #9. **Complete for this slice.** The location card now gives two tries per question. On the first wrong pick the card keeps "Not quite, try again.", disables the option just picked and shows the question's hint ("Hint: …"). A right pick on either try completes the card as in V0. A second wrong pick shows "No tries left.", locks the options and calls a new optional `onFail(questionId)` prop. The placeholder strawberry question gets a placeholder hint.

**Review decisions**
- **Version order:** this is a V2 feature built while V1 (#5 / PR #20, #6, #7) is still open, against AGENTS.md rule 5. The user approved the exception at intake. The change touches only the card and the placeholder level, and none of the files PR #20 changes.
- **Follow-up:** #10 wires `onFail` in `App.tsx` and rotates to another question. Until then, closing and reopening a failed card starts its two tries over. Not a merge blocker.

## Story

- **Story 1 (two tries with a hint):** a wrong first pick shows the hint, or "Not quite, try again." alone when the question has no hint, and allows one more pick. A right pick on either try completes the card. A second wrong pick ends the question.

## Decisions

The user decided: build now despite V1 being open; add Story 1 to the issue; scope and size S; plan approved.

Assumed defaults (change any):
- After the second wrong pick, the options lock and the status reads "No tries left."; the card stays open until closed.
- The option picked wrong first is disabled for the second try, so the second try is a real one.
- The status keeps "Not quite, try again." and the hint shows on its own line as "Hint: …".
- Placeholder hint: "Spell it out slowly: s-t-r-a-w-b-e-r-r-y."
- `onFail` is optional; `App.tsx` stays unwired until #10.

## Evidence

- Story 1, criterion 1 (right on try 1, right on try 2 after the hint, wrong twice calls `onFail`) -> pass -> `LocationCard.test.tsx` component tests (each new test seen failing on a break of the behaviour it guards)
- Story 1, criterion 2 (no hint still allows the second try) -> pass -> `LocationCard.test.tsx › allows a second try on a question without a hint`
- Story 1, criterion 3 (`npm run verify` passes) -> pass: check, test (40/40) and build on `f5ed4de`
- In the real app (`npm run dev`, headless Chrome): after "1" the hint shows and "1" is disabled ([screenshot](https://github.com/francisbrero/world-maths/blob/a29263c639e7c3aa113c17b768613a037703c691/docs/dev/active/issue-9/evidence/1-hint.png)). After "2" the card says "No tries left." with every option locked ([screenshot](https://github.com/francisbrero/world-maths/blob/a29263c639e7c3aa113c17b768613a037703c691/docs/dev/active/issue-9/evidence/2-no-tries-left.png)). A reopened card answered "1" then "3" is accomplished ([screenshot](https://github.com/francisbrero/world-maths/blob/a29263c639e7c3aa113c17b768613a037703c691/docs/dev/active/issue-9/evidence/3-right-on-second-try.png)).
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: S, 31 production lines in 3 files (`LocationCard.tsx`, `LocationCard.css`, `01-placeholder.json`), plus 49 test lines.

## Rollback

Revert the merge commit. No data or saved progress is involved.

[Supporting evidence](https://github.com/francisbrero/world-maths/pull/22#issuecomment-7855235809)

🤖 Generated with [Claude Code](https://claude.com/claude-code)

<!-- harness-review: head=722f8c408b7e543934f315c9ffd5338cfa7064b2 reviewer=external codex=hg -->

