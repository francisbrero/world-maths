## Summary

Closes #68. Challenges can now be four new kinds of question as well as multiple choice: put items in order, estimate on a slider, type a short answer, or tap the right spot on a figure. Every type works with the two tries, the hint, the rotation to another question and the explanation, and gives the same feedback as the choice tiles: a shake and red on a wrong try, green on the right one.

**What changes**

- `src/engine/types.ts`: `Question` is now a union of `ChoiceQuestion` (`type` may be left out, so existing files load as before), `OrderQuestion`, `EstimateQuestion`, `FillQuestion` and `TapQuestion`, as in docs/game-cards.md.
- `src/engine/checkAnswer.ts`: one rule per type. An order answer is right only when the whole sequence matches. An estimate is right within the tolerance, with slack for floating-point error capped at a millionth of a step. A fill answer is trimmed, case-insensitive and compared as a number when both sides are plain numbers (".5" = "0.5" = "0.50", "1,729" = "1729"; "22/7" against "3.142857" stays a text compare), and `accept` lists other right answers. A tap is right when the spot is `answerId`.
- `src/engine/questions/`: one component per type, chosen by `QuestionInput`, plus `validateQuestion.ts`.
  - **order:** a shuffled list that is never already in order. Drag a row by its grip with a mouse or a finger, or use the Move up and Move down buttons from the keyboard; a live region reads out each move. Then press Check.
  - **estimate:** a slider with the value and unit shown large, then Check. Each wrong try leaves a mark on the track. Once right, the card shows where the answer was, the band of slider steps that counted, and a line such as "The answer: 40,000 km. Anything from 36,000 km to 44,000 km counted."
  - **fill:** a short text field. Enter submits. Phones get a number pad when the answer is a number.
  - **tap:** the widget's still figure (`getExplorable(widget)` in figure mode) with a button over each hotspot, named by its `label`.
- `src/engine/LocationCard.tsx`: the challenge block now renders `QuestionInput` instead of the option tiles. The card keeps every answer given to the question. A trip to the story tab and back keeps the player's order, slider value or text. "Try again" on a one-question pool starts the answer area afresh.
- `src/engine/validate.ts`: exports its `Checker` and hands each question to `validateQuestion`.
- Docs: `docs/game-cards.md` now says how each type plays and what `npm test` checks. `docs/content.md` points to it. Decision 5 in `storyline.md` lists the new types.

Level validation now checks:
- **order:** at least 3 items, no repeats.
- **estimate:** `max` above `min`; the track a whole number of steps; `answer` inside [min, max] and on a step; a tolerance of 0 or more that leaves some of the track wrong.
- **fill:** a non-empty `answer` and non-empty `accept` entries.
- **tap:** a widget kind from the catalogue whose own `validate` accepts the params; at least 2 hotspots with unique ids, x and y from 0 to 100 and r above 0; `answerId` one of the hotspots.

## Decisions I made (change any)

1. **Tap figure frame.** The figure is drawn in the same 3:2 frame as #75's figure visuals, so a widget looks the same in a story beat and in a tap question. x is percent of the frame's width and y of its height; r is percent of the width. Each spot is at least 44px across whatever its r. This is recorded in docs/game-cards.md.
2. **No answer reveal after a fail.** The estimate's answer mark and range show only once the question is right, like choice. A failed question can come back after the card restarts.
3. **A wrong answer can't be checked twice.** Check stays disabled until the order, value or text differs from a try that was already wrong; for fill, "60.0" counts as the same as "60". Check disappears once the question is locked.
4. **Where the slider starts.** It starts on the middle step. If the middle would already be right, it starts at the end of the track farther from the answer.
5. **Estimate number format.** Values show the step's decimals and a true minus sign. Thousands are grouped only when the track reaches 10,000, so years read 1637, not 1,637. %, ° and similar units follow the number without a space; other units get a space.
6. **What fill counts as a number.** Plain decimals, signed or not, with optional thousands groups of three separated by commas or spaces. Fractions, decimal commas ("0,5") and exponents compare as text, so content lists them in `accept` if they should count. The number pad is used only for a numeric answer of 0 or more, because the iOS decimal pad has no minus key.
7. **Order items must be distinct.** Repeats would make more than one order right.
8. **Hotspot labels are not drawn.** They are the buttons' accessible names only, since a visible label could give the answer away. A wrong spot is disabled like a wrong tile.

## Evidence

Headless Chrome (playwright-core with local Google Chrome) against `npm run dev` at 1280x800 and 390x844, the phone as a touch device. Demo questions of each type were added to Babylon in a local edit of `01-ancient.json` that is not committed. The script read back the status line after each step:
- wrong, then right, for every type;
- two wrong tries on fill (failed);
- the order put right with Move up from the keyboard;
- a row dragged from first to last place, across three rows, with the mouse and with touch events.

The tap figure shows the registry's placeholder, because no widget is merged yet.

| | Laptop 1280x800 | Phone 390x844 |
|---|---|---|
| Order, wrong | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/laptop-order-wrong.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/phone-order-wrong.png?raw=true" width="180"> |
| Order, right | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/laptop-order-right.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/phone-order-right.png?raw=true" width="180"> |
| Order, dragging | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/laptop-order-dragging.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/phone-order-dragging.png?raw=true" width="180"> |
| Estimate, wrong | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/laptop-estimate-wrong.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/phone-estimate-wrong.png?raw=true" width="180"> |
| Estimate, right | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/laptop-estimate-right.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/phone-estimate-right.png?raw=true" width="180"> |
| Estimate with tolerance, right | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/laptop-estimate-km-right.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/phone-estimate-km-right.png?raw=true" width="180"> |
| Fill, wrong | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/laptop-fill-wrong.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/phone-fill-wrong.png?raw=true" width="180"> |
| Fill, right | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/laptop-fill-right.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/phone-fill-right.png?raw=true" width="180"> |
| Fill, no tries left | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/laptop-fill-failed.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/phone-fill-failed.png?raw=true" width="180"> |
| Tap, wrong | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/laptop-tap-wrong.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/phone-tap-wrong.png?raw=true" width="180"> |
| Tap, right | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/laptop-tap-right.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/3d9579fdffc51dab6b45b805407bdb978f386068/docs/dev/completed/issue-68/evidence/phone-tap-right.png?raw=true" width="180"> |

- **Unit tests for every checkAnswer rule:** pass (`checkAnswer.test.ts`, `order.test.ts`, `estimate.test.ts`, `validate.test.ts`).
- **Component tests for each type, keyboard included:** pass. There is one file per type in `src/engine/questions/`. They cover Move up and Move down with focus kept, Tab to Check and Enter, Enter in the field, Enter and Space on a hotspot, and a pointer drag.
- **Rotation and failed-question tracking across mixed types:** pass. A `LocationCard` test fails a fill question and moves on to a tap question. An `App` test fails an order question, checks that it is saved as failed, reloads, finds the fill question, then fails that one too and sees the card restart.
- **`npm run verify` passes:** 486 tests, after rebasing on origin/main at 14e9bc2 (#75).
- Each review fix was checked by breaking it on purpose; a test failed every time.
- There is no CI in this repo; the local pre-PR gate (`npm run verify`) is the gate.

Size: L. 1295 production lines, most of them new files under `src/engine/questions/` (about 470 of CSS); 892 lines of tests.

## Review

`hg:code-reviewer` (Codex), one round, MATERIAL_FINDINGS true. Fixed:
- A drag could stop after one row, because the moved row lost pointer capture. The list now captures the pointer.
- A trip back to the story lost the order, slider or text. The card now keeps every answer given.
- The estimate's floating-point slack grew with the answer. It is now capped at a millionth of a step.
- A test for the order type failed about one run in 24.
- The step bound rejected a valid 0.1 to 0.3 track in steps of 0.2.
- Very small steps lost their decimals.
- A tolerance could make the whole track right.
- The tap test only passed against the placeholder.
- The shuffle tests used real random numbers.

Kept, with reasons:
- No answer reveal after a fail (decision 2).

## Known limits and follow-ups (not blocking)

- The widget sessions (#63 to #67) should make their figure mode fill its frame. Tap hotspots are placed against the frame, not against the drawing inside it.
- Hotspots may overlap; validation doesn't check that.

## Rollback

Revert the merge commit. Saved progress keeps working: question ids are unchanged and no content uses the new types yet.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
