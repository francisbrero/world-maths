## Summary

Closes #88. Four era sessions (#69 to #73) checked the game-card content rules from docs/game-cards.md by hand, because `npm test` didn't check them. Now it does.

`src/content/levels/levels.test.ts` checks every place that has `beats` for:

- 2 to 4 beats
- at least 2 different visual kinds
- an explorable
- exactly 10 questions
- at least 3 questions that aren't multiple choice, using at least 2 of the new types

Each broken rule fails with one line that names the level and the place, for example `level medieval, place bhillamala: has no explorable`.

All 29 places in today's five level files pass.

**Engine change (4 lines):** a level file with 1 or 5 beats never reaches this test. `validateLevel` throws on load, and its message named only the file and an array index. It now names the place too, the way the explorable errors already do: `02-medieval.json: geographies[0].card.beats at "bhillamala" must be a list of 2 to 4 beats`.

## Decisions I made (change any)

1. Each rule's "fails when broken" check is a permanent test. It breaks an in-memory copy of the first game-card place (Babylon) and expects exactly that rule's line, so a later edit can't quietly switch a rule off. The cost: rewording a message means updating the table.
2. A question with no `type` counts as multiple choice, as in types.ts.
3. The 10-question rule repeats the older content-track check (`toHaveLength(10)`). I kept it because the issue lists it and the new line names the place.
4. I named the place in `validateLevel`'s beat-count error, as above, rather than leave that rule unable to name the place on a real file.

## Evidence

- `npm run verify`: pass, 882 passed (882), on origin/main at ac3bb09 (#87).
- Broke a real file by hand (02-medieval.json), then restored it:
  - removed Bhillamala's explorable and cut Baghdad to 9 questions: failed with `level medieval, place bhillamala: has no explorable` and `level medieval, place baghdad: has 9 questions, not 10`
  - cut Bhillamala to 1 beat: loading failed with the message above
- Code review (hg:code-reviewer): fixed the beat-count message, and made the "5 beats" and "9 questions" breaks independent of the source place's shape.
- No UI change, so no screenshots.
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

## Rollback

Revert the merge commit.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
