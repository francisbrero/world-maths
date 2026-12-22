# Plan for #71: game cards content, Era 3

Size: M (one level file, about 500 changed lines of JSON, no code). Plan review skipped: background session, short plan (CLAUDE.md).

- `src/content/levels/03-early-modern.json`: each of the six places (Bologna, Edinburgh, Leiden, Toulouse, Cambridge, Paris) gets 4 beats from its history paragraphs, each at most 50 words with a drawn visual and alt text, at least two visual kinds per place; `history` removed, `keyFact` kept.
- One explorable per place: complete-square (Bologna), log-scale (Edinburgh), coordinate-plot circle (Leiden), probability-sim problem of points (Toulouse), coordinate-plot parabola with area (Cambridge), series-sum leibniz-pi (Paris).
- 10 questions per place, at least 3 not multiple choice using at least 2 new types. Questions that stay the same keep their ids; new ones get new ids.
- Check every place in the browser (each beat, the explorable, each new question type); hotspots placed from the widgets' drawing coordinates and measured in the browser.
- No engine changes. `npm run verify` before push.
