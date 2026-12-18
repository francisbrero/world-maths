# Plan — issue #9: two tries per question, with a hint after the first wrong answer

## Summary
LocationCard gives the player two tries. First wrong pick: the status keeps "Not quite, try again.", the card shows the question's `hint` (when it has one) and disables the option just picked. Second wrong pick: options lock, status reads "No tries left.", and the card calls the new optional `onFail(questionId)`. A right pick on either try completes the card as in V0. The placeholder question gets a placeholder hint.

## Scope check
- Engine names no era, place or question: hint text comes from `question.hint`; only generic UI text is in code (REVIEW.md failure 1).
- Two-tries rule enforced (REVIEW.md failure 5); the V0 loop still works end to end (failure 2).
- Out of scope: choosing the next question (#10). App.tsx is not touched (PR #20 rewrites it); `onFail` stays unwired until #10.
- Version-order exception: V2 while V1 is open, approved at Gate 1.

## Stories
- Story 1: a player who picks wrong sees the hint and gets one more pick; right on either pick completes the card; a second wrong pick ends the question and the caller hears `onFail`.

## Reuse scan
- `checkAnswer` (src/engine/checkAnswer.ts) — reuse as is.
- `Question.hint` (src/engine/types.ts:10) and its validation (validate.ts:76) — already exist; reuse.
- `Status` state in LocationCard.tsx — extend with `'failed'` and a list of wrong picks.

## Smallest change
No new component, no try counter in App, no persistence of failures (#10), no hint styling beyond one class.

## Mirror sites
none — `git grep -n -w onComplete -- src` shows the only card caller is src/App.tsx, which stays untouched (onFail is optional).

## Stale words
none — the "Not quite, try again." status text is kept, so App.test.tsx and the issue-3/4 records stay true.

## Size estimate
Phase 1: LocationCard.tsx ~25, LocationCard.css ~4, 01-placeholder.json 1 → ~30 prod lines, 3 files. Total S (P1 bucket S).

## Phase 1
Files: src/engine/LocationCard.tsx, src/engine/LocationCard.css, src/content/levels/01-placeholder.json, src/engine/LocationCard.test.tsx.
Steps:
1. Props: add `onFail?: (questionId: string) => void`.
2. State: `Status = 'idle' | 'wrong' | 'right' | 'failed'` and `wrongPicks: number[]`. On pick: right → 'right', `onComplete(geography.id)`. Wrong with no earlier wrong pick → 'wrong', record the index. Wrong with one earlier wrong pick → 'failed', `onFail?.(question.id)`.
3. Render: option disabled when status is 'right' or 'failed', or its index is in `wrongPicks`. Status text: 'wrong' → "Not quite, try again."; 'failed' → "No tries left."; 'right' → "Correct!". When status is 'wrong' and `question.hint` is set, a `<p className="location-card__hint">Hint: {question.hint}</p>`. CSS: italic hint.
4. Content: `"hint": "Spell it out slowly: s-t-r-a-w-b-e-r-r-y."` on strawberry-rs.
5. Tests (LocationCard.test.tsx; fixture q-a gets `hint: 'Hint A'`):
   - rework "shows feedback on a wrong pick and allows another pick" → "right on the second try after the hint": pick 'pass' → status "Not quite, try again.", "Hint: Hint A" shown, 'pass' disabled, onFail not called; pick 'z' → onComplete('geo-a').
   - new "wrong twice calls onFail and locks the options": pick 'pass', then 'x' → onFail('q-a') once, status "No tries left.", all options disabled, onComplete not called.
   - new "a question without a hint still allows the second try": geography copy whose question has no hint; pick 'pass' → no "Hint:" text, 'z' still enabled; pick 'z' → onComplete.
   - "calls onComplete once on the right pick" already covers right on the first try.
Verify: `gate-pass.sh run --row check`, then `--row test`.

## Gates & tests
- Tests per story: Story 1 / criterion 1 → LocationCard.test.tsx "calls onComplete once on the right pick" (try 1), "right on the second try after the hint", "wrong twice calls onFail and locks the options". Criterion 2 → "a question without a hint still allows the second try". Criterion 3 → npm run verify. Runner: vitest (jsdom).
- Test budget: Reused guards: LocationCard.test.tsx "calls onComplete once on the right pick", App.test.tsx V0 loop test (wrong then right still works with the real placeholder level). Removed tests: none (one reworked). Net new tests: 2 for Story 1.
- Gates expected: npm run check (tsc + oxlint), npm test, npm run verify (pre-PR). No CI. content levels.test.ts validates the JSON change.
- Quality-ratchet risks: none.
- Docs to update: N/A — storyline.md decision 6 already describes V2 two tries with a hint; no decision changes.

## Story evidence
Story 1: npm run dev, open the Alexandria card, pick "1" → hint shown and "1" disabled; pick "2" → "No tries left.", options locked; close and reopen, pick "1" then "3" → Accomplished. Screenshots via headless Chrome, in Phase 1.

## Live-run prerequisites
- dev server — ok: npm install ran; recipe `npm run dev` (port picked at run time).

## Measured queries
N/A: no queries.

## Deferrals
- francisbrero/world-maths#10: what happens after the second wrong try (rotate to another question); App wires `onFail` there.

## Risk paths
none (profile has no risk paths).

## Edge cases
- No hint: second try still allowed, no hint line (tested).
- Same wrong option twice: impossible, the first wrong option is disabled.
- Reopened accomplished card: starts 'right', unchanged.
- Closing and reopening a failed card: remounts (keyed by id), tries start over until #10. Accepted interim.
- Empty, permission, pagination, concurrency: N/A, client-only component.

## Decisions
product:
- Build #9 now despite V1 open; PR notes the exception. decided by: user
- Story 1 added to the issue. decided by: user
- Scope and size S. decided by: user
- After the second wrong pick: options lock, status "No tries left."; card stays until closed. decided by: default
- The first wrong option is disabled for the second try. decided by: default
- The status keeps "Not quite, try again." and the hint shows on its own line "Hint: …". decided by: default
- Placeholder hint: "Spell it out slowly: s-t-r-a-w-b-e-r-r-y." decided by: default
architecture:
- none
technical:
- `onFail` is an optional prop; App.tsx untouched. decided by: default (no alternative weighed; App is PR #20's)
