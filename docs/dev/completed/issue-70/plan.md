# Plan: issue #70, Era 2 (Medieval) game cards

- Rewrite the five places of src/content/levels/02-medieval.json to docs/game-cards.md: 4 beats each (portrait, formula, artifact, figure, map-inset or quote), history removed, keyFact kept.
- One explorable per place, from the catalogue's suggestions: Bhillamala signed-numbers, Baghdad complete-square (x² + 10x = 39), Maragheh unit-circle with the table, Sangamagrama series-sum (madhava-pi), Pisa sequence-grower (fibonacci).
- 10 questions per place: keep the ids of questions that stay the same question (some now fill, order or estimate), drop the weakest to make room for new order and tap questions. At least 3 non-choice and 2 new types per place.
- Check facts against eras.md and the MacTutor pages; check every beat, explorable and new question type in the browser (laptop and phone); tap hotspots measured against the drawn pieces.
- No engine or test changes. npm run verify before push.
