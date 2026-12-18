# Plan: issue #3, LocationCard with a multiple-choice question

Short plan per CLAUDE.md (small issue). Plan review loop skipped: change is well under 200 lines.

## Summary
New `LocationCard` React component in `src/engine/`. Props: `geography: Geography`, `onComplete(geographyId: string)`, `onClose()`. Renders `card.title`, `card.date`, each `card.history` paragraph, then `questions[0]` with one button per option. Answers go through the existing `checkAnswer`. Not wired into App (Gate 1 decision).

## Scope check
- Engine names no era, place or question: every string shown comes from the `geography` prop; only generic UI text ("Close", "Not quite, try again.", "Correct!") is hard-coded.
- Out of scope: two tries, hints, rotation (V2); the animation and banner (#4); map wiring (#2).

## Stories
- Story 1: a player reads the card, picks wrong answers and gets feedback, picks the right one (onComplete once, options locked, "Correct!"), and can close it.

## Reuse scan
- `src/engine/types.ts` Geography/Card/Question: reuse as the prop type.
- `src/engine/checkAnswer.ts` checkAnswer: reuse for the answer check.

## Smallest change
No state outside the component, no modal library, no focus trap, no Escape key. The parent decides when to render it (and should key it by geography id to reset state).

## Mirror sites
none — `git grep -n -w LocationCard -- . ':!docs/dev/active'`

## Stale words
none

## Size estimate
Phase 1: ~70 prod lines (LocationCard.tsx ~55, LocationCard.css ~15), 2 prod files. Total S, same as P1.

## Phase 1
Files: `src/engine/LocationCard.tsx`, `src/engine/LocationCard.css`, `src/engine/LocationCard.test.tsx`.
Steps:
1. Component: `<section role="dialog" aria-labelledby=...>` with a Close button (calls `onClose`), `<h2>` title, date, history `<p>`s, question prompt, option buttons. State `status: 'idle' | 'wrong' | 'right'`. On pick: `checkAnswer(question, i)`; wrong → status 'wrong', show "Not quite, try again." (role="status"); right → status 'right', show "Correct!", call `onComplete(geography.id)`, disable all option buttons. A geography with no questions renders the card without a question block (validateLevel already rejects that in content, so this is only a guard).
2. Plain CSS, imported by the component.
3. Tests with Testing Library + user-event and an inline test geography (no content import), `afterEach(cleanup)` since vitest globals are off.
Verify: `npm run check`, then `npm test`.

## Gates & tests
- Tests per story (Story 1), in `src/engine/LocationCard.test.tsx`:
  1. shows title, date, history paragraphs and one button per option;
  2. a wrong pick shows the feedback, does not call onComplete, and a later right pick still works;
  3. the right pick calls onComplete once with the geography id, shows "Correct!", disables options (a second click doesn't call it again);
  4. Close calls onClose.
- Test budget: Reused guards: none (no existing UI tests cover this). Removed tests: none. Net new tests: 4 for Story 1 (one per criterion behaviour; the 4th covers the Close criterion).
- Gates expected: `npm run check` (tsc + oxlint), `npm test`, `npm run verify` (adds vite build). No CI checks.
- Quality-ratchet risks: none.
- Docs to update: N/A: no doc describes engine components yet; storyline.md decisions unchanged.

## Story evidence
Story 1: no running app path (component not wired into App, Gate 1 decision). Evidence is the component tests run through Testing Library in jsdom, quoted in the PR; the in-browser check comes with the map wiring (#2). Decided by the user at Gate 1.

## Live-run prerequisites
none — tests run locally under jsdom.

## Measured queries
N/A: no queries.

## Risk paths
none (profile has none).

## Edge cases
- Empty questions: card renders without a question block (guard; content validation forbids it).
- Repeated right clicks: options disabled after the right pick, onComplete once.
- Geography prop changes while mounted: parent keys by id; noted in a code comment.
- Error, permission, pagination, versions, concurrency: N/A, pure client component.

## Decisions
- product: component only, no App wiring (decided by: user)
- product: "Correct!" + lock options after the right pick (decided by: user)
- product: wrong pick incl. "I don't know" shows "Not quite, try again." (decided by: user)
- technical: local useState for answer status, no reducer or context (second reviewer: in-model (claude-opus-5-5, trivial choice under the plan-review skip for <200 lines))
