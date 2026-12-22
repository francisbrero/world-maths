# Issue #88 context

## Decisions

- Branch `test/issue-88-content-rules`, state folder `issue-88`. decided by: coordinator brief
- The checker is a helper inside levels.test.ts, not in src/engine/validate.ts: the issue asks for the test there, and moving the rules into validateLevel would change what loads at runtime. decided by: issue
- The "fails for each rule" check is kept as tests that break an in-memory copy of the first game-card place (Babylon today) rather than a one-off manual check, so a later edit can't quietly turn a rule off. decided by: default
- A question with no `type` counts as multiple choice, as in types.ts. decided by: types.ts
- Failure lines read `level medieval, place bhillamala: has no explorable`, using the ids from the level file. decided by: default
- The beat count is checked again here although validateLevel rejects it first; it costs one line and names the place. decided by: default

## Story Evidence

- All 29 places in the five level files have beats today and pass: every place has 4 beats, 3 or 4 visual kinds, an explorable, 10 questions, 3 or 4 non-choice questions of 2 or 3 types.
- Broke a real file by hand (02-medieval.json: removed Bhillamala's explorable, cut Baghdad to 9 questions): the per-level test failed with `level medieval, place bhillamala: has no explorable` and `level medieval, place baghdad: has 9 questions, not 10`. File restored.
- No UI change, so no browser screenshots.
