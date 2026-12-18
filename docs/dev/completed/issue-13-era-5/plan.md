# Plan: issue #13, Era 5 (20th century) content

## Summary
Add `src/content/levels/05-20th-century.json`: Era 5 from docs/content/eras.md, six locations (Madras, Vienna, Moscow, Cambridge, Tokyo, Princeton). Each gets a card (title, date, 2–3 paragraphs keeping every eras.md Note) and 10 multiple-choice questions with a hint and an explanation that works out the answer. No calculator needed. Part of #13; Eras 2–4 come from parallel sessions.

## Scope check
- No engine change (AGENTS.md rule 2; REVIEW.md failure 1).
- Facts and answers match eras.md and its MacTutor sources (REVIEW.md failures 3, 4).
- The file passes the existing `levels.test.ts` checks: validateLevel, known base map, content-track rules (REVIEW.md failure 6).

## Phase 1
Write the level: `id: "20th-century"`, `order: 5`, `title: "20th century"`, `period: "1900 to 2000"`, `map: "modern-world"` (eras.md's map for Era 5). Geography ids madras, vienna, moscow, cambridge, tokyo, princeton; lat/lon from eras.md.

## Phase 2
Content checks the tests can't do: roster vs eras.md, a blind re-solve of the 60 questions by an independent agent, a fact check against the 7 cited MacTutor pages, `git diff --stat origin/main...HEAD -- src/engine` empty. Then `npm run verify`.

## Size
L by line count: one JSON file of about 590 lines, no code. No new tests: the content-track block in levels.test.ts already covers every non-placeholder level.
