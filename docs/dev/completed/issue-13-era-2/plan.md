# Plan: issue #13, Era 2 (Medieval) content

## Summary
Add `src/content/levels/02-medieval.json`: Era 2 from docs/content/eras.md, five locations (Bhillamala, Baghdad, Maragheh, Sangamagrama, Pisa), each with a card (title, date, 2–3 paragraphs keeping every Note caveat) and 10 multiple-choice questions with a hint and an explanation. Part of #13; Eras 3–5 run in parallel sessions.

## Scope
- One new JSON file. No engine change, no test change (levels.test.ts already checks every non-placeholder level against the content-track rules).
- `order: 2` (after #26 makes Ancient order 1). `map`: `medieval-world` if it exists in src/engine/maps.ts on origin/main at push time, else `modern-world`.

## Checks
- npm run verify (with a temporary non-colliding order until #26 merges).
- Blind re-solve of the 50 questions by an independent agent, answer keys hidden.
- Fact check of cards, answers and explanations against the five MacTutor pages eras.md cites.
- Roster: names and lat/lon match eras.md; Note caveats kept (Maragheh, Sangamagrama).
- `git diff --stat origin/main...HEAD -- src/engine` empty.
