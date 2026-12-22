# Issue #68 context

## Decisions

- Branch feat/issue-68-question-types from origin/main in the session's own worktree (no EnterWorktree, per the launch brief). decided by: user brief
- Challenge state stays in LocationCard (status, answers given, attempt); each type's answer area is a component in src/engine/questions/, picked by QuestionInput. LocationCard's diff is the answer handler and one JSX block, since #61 owns the card. decided by: default (coordinator: keep shared-file changes small)
- Question validation lives in questions/validateQuestion.ts; validate.ts exports its Checker. decided by: default
- Order items must be distinct (repeats make more than one order right and can leave no shuffle out of order). decided by: default
- Estimate: max - min must be a whole number of steps; tolerance may not make the whole track right. decided by: default + code review round 1
- Estimate slider starts at the middle step, or the end farther from the answer when the middle would already be right. decided by: default
- Estimate answer and band shown only once right, not after a fail, like choice (the question can come back after a restart). decided by: default
- Estimate values: step's decimals, thousands grouped only when the track reaches 10,000 (years read 1637), true minus sign, no space before %, °. decided by: default
- Fill: numbers are plain decimals with optional thousands groups; fractions, decimal commas and exponents compare as text (content can list them in accept). Inner spaces collapse. Number pad (inputMode decimal) only for a numeric answer of 0 or more (iOS decimal pad has no minus). decided by: default
- Tap: the figure sits in the same 3:2 frame as #62's figure visual, widget fills it; x is percent of the width, y of the height, r of the width; hotspots at least 44px; at least 2 hotspots. Recorded in docs/game-cards.md. Was a square until #75 merged with its 3:2 figure frame. decided by: default (contract: "0–100 box"; coordinator: figures fill a 3:2 frame)
- A second check of an answer already tried wrong is disabled (Check greyed, same as a disabled wrong tile). Check is hidden once the question is locked. decided by: default
- Wrong tap spots are disabled like wrong tiles; hotspot labels are accessible names only, not drawn (drawn labels could give the answer away). decided by: default

## Gates

- Plan review: skipped (background session, short plan)
- Gate 1 / Gate 3: not asked (background run; decisions listed for the PR)
- Tracker: GitHub only
- CI: none; `npm run verify` is the gate

## Code Review

Round: 1/1
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: true
- [high] drag could end after one row: capture released when the row is re-inserted → the list captures the pointer and handles move/up
- [high] a trip back to the story lost the order, slider or text (and drew a fresh list as right) → the card keeps every answer; areas start from the last one
- [high, below bar] estimate float slack grew with the answer → capped at a millionth of a step
- [high] no answer reveal after a fail → kept as is, consistent with choice (listed for the PR)
- [major] flaky order fail test (1 in 24) → second wrong order built from what is shown
- [major] step bound rejected 0.1→0.3 by 0.2; tiny steps lost decimals → fixed, tests added
- [major] tap test relied on the placeholder → stub widget shows mode and params
- [major] random shuffle tests → deterministic random sequences
- [minor] tolerance covering the whole track → rejected by validation
- Not reproduced, no change: startValue vs checkAnswer arithmetic (it calls checkAnswer), revealed bounds rounding (rightRange uses whole steps)

## Test Evidence

- Mutations reverted after: order area not starting from last answer, old float slack, no remount key on Try again, range sentence on tolerance > 0 → each caught by a test.
- `npm run verify`: check, 452 tests, build pass on origin/main 14e9bc2 (#75).

## Story Evidence

`npm run dev`, playwright-core driving local Chrome headless at 1280x800 and 390x844 (phone as a touch device), with demo questions of each type added to Babylon in a local, uncommitted edit of 01-ancient.json. Per type: wrong then right (and fill failed), statuses read back; order arranged with Move up by keyboard; order dragged first to last with the mouse and with CDP touch events, three rows. evidence/*.png

## Docs Impact

- docs/game-cards.md: how each type plays and what npm test checks; the tap frame
- docs/content.md: pointer to the new types
- storyline.md: decision 5 (question format) lists the new types

## Size

2	0	docs/content.md
7	0	docs/game-cards.md
39	4	src/App.test.tsx
1	1	src/content/levels/levels.test.ts
31	0	src/engine/LocationCard.test.tsx
32	46	src/engine/LocationCard.tsx
157	3	src/engine/checkAnswer.test.ts
55	4	src/engine/checkAnswer.ts
39	0	src/engine/questions/ChoiceQuestion.tsx
109	0	src/engine/questions/EstimateQuestion.test.tsx
69	0	src/engine/questions/EstimateQuestion.tsx
99	0	src/engine/questions/FillQuestion.test.tsx
64	0	src/engine/questions/FillQuestion.tsx
134	0	src/engine/questions/OrderQuestion.test.tsx
168	0	src/engine/questions/OrderQuestion.tsx
28	0	src/engine/questions/QuestionInput.tsx
72	0	src/engine/questions/TapQuestion.test.tsx
48	0	src/engine/questions/TapQuestion.tsx
94	0	src/engine/questions/estimate.test.ts
62	0	src/engine/questions/estimate.ts
43	0	src/engine/questions/order.test.ts
24	0	src/engine/questions/order.ts
524	0	src/engine/questions/questions.css
31	0	src/engine/questions/testUtils.tsx
28	0	src/engine/questions/types.ts
93	0	src/engine/questions/validateQuestion.ts
55	4	src/engine/types.ts
82	2	src/engine/validate.test.ts
5	14	src/engine/validate.ts