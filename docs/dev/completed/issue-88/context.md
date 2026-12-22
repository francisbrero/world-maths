# Issue #88 context

## Decisions

- Branch `test/issue-88-content-rules`, state folder `issue-88`. decided by: coordinator brief
- The checker is a helper inside levels.test.ts, not in src/engine/validate.ts: the issue asks for the test there, and moving the rules into validateLevel would change what loads at runtime. decided by: issue
- The "fails for each rule" check is kept as tests that break an in-memory copy of the first game-card place (Babylon today) rather than a one-off manual check, so a later edit can't quietly turn a rule off. decided by: default
- A question with no `type` counts as multiple choice, as in types.ts. decided by: types.ts
- Failure lines read `level medieval, place bhillamala: has no explorable`, using the ids from the level file. decided by: default
- A real file with 1 or 5 beats never reaches the new test: validateLevel throws on load, so the test file fails to collect. Its message named the file and an index only, so it now names the place too (`02-medieval.json: geographies[0].card.beats at "bhillamala" must be a list of 2 to 4 beats`), the way the explorable errors already do. A 4-line change in src/engine/validate.ts, plus two expected messages in validate.test.ts. The helper still checks the beat count for the in-memory copies. decided by: code review
- The 10-question rule overlaps the older content-track test (`toHaveLength(10)`); kept because the issue lists it and the new line names the place. decided by: issue
- The per-rule break tests stay in the suite, with exact messages: they are the issue's "fails for each rule" check, and a wording change only means updating the table. decided by: default (reviewer suggested dropping them)

## Story Evidence

- All 29 places in the five level files have beats today and pass: every place has 4 beats, 3 or 4 visual kinds, an explorable, 10 questions, 3 or 4 non-choice questions of 2 or 3 types.
- Broke a real file by hand (02-medieval.json: removed Bhillamala's explorable, cut Baghdad to 9 questions): the per-level test failed with `level medieval, place bhillamala: has no explorable` and `level medieval, place baghdad: has 9 questions, not 10`. File restored.
- Broke Bhillamala to 1 beat by hand: loading fails with `02-medieval.json: geographies[0].card.beats at "bhillamala" must be a list of 2 to 4 beats`. File restored.
- Code review (hg:code-reviewer, codex): fixed the beat-count message, made the "5 beats" and "9 questions" breaks independent of the source place's shape; kept the duplicate 10-question line and the break table (see Decisions).
- No UI change, so no browser screenshots.
