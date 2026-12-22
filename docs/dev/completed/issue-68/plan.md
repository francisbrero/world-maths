# Plan for #68: question types (order, estimate, fill, tap)

Size: M (about 600 production lines, mostly new files under src/engine/questions/). Plan review skipped: background session, short plan (CLAUDE.md).

- `src/engine/types.ts`: `Question` becomes the union of `ChoiceQuestion` (type may be omitted), `OrderQuestion`, `EstimateQuestion`, `FillQuestion`, `TapQuestion`, as in docs/game-cards.md.
- `src/engine/checkAnswer.ts`: `checkAnswer(question, answer)` for every type; fill's number parsing and text normalising live here.
- `src/engine/questions/validateQuestion.ts`: per-type validation; `validate.ts` exports its `Checker` and calls it.
- `src/engine/questions/`: `ChoiceQuestion`, `OrderQuestion`, `EstimateQuestion`, `FillQuestion`, `TapQuestion`, and `QuestionInput` that picks one by type; `questions.css`.
- `src/engine/LocationCard.tsx`: the challenge step keeps its two-tries state but stores wrong answers of any type and renders `QuestionInput` instead of the option tiles.
- Tests: checkAnswer rules, validation, one component test file per type (keyboard included), mixed-type rotation and fail tracking in LocationCard and progress.
- Evidence: each type right and wrong at 1280x800 and 390x844, from a level file edited locally (not committed).
