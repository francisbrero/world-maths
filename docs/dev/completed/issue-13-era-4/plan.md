# Plan: issue #13, Era 4 (18th and 19th centuries) content

## Summary
Add `src/content/levels/04-18th-19th-centuries.json`: Era 4 from docs/content/eras.md, six locations (Königsberg, Göttingen, Kazan, Paris, London, Halle). Each location gets a card (title, date, 3 paragraphs keeping each Note caveat) and 10 multiple-choice questions on its breakthrough, each with a hint and an explanation that works the answer out. Part of #13; one PR per era.

## Scope check
- No engine change (AGENTS.md rule 2; REVIEW.md failure 1).
- Facts match eras.md and its MacTutor sources (REVIEW.md failures 3, 4).
- The file passes validateLevel and the content-track block in levels.test.ts (REVIEW.md failure 6).

## Reuse
- src/content/levels/levels.test.ts already checks every non-placeholder level (2–3 paragraphs, 10 questions, hints, explanations, distinct options). No test change.

## Phase 1
Write the level file: `id: "18th-19th-centuries"`, `order: 4`, `title: "18th and 19th centuries"`, `period: "1700 to 1900"`, `map: "modern-world"` (the base map eras.md assigns to Era 4). Geography ids konigsberg, gottingen, kazan, paris, london, halle; names and lat/lon from eras.md.
Verify: npm run verify.

## Phase 2
Content checks: roster against eras.md, a blind re-solve of the 60 questions, a fact check against the downloaded MacTutor pages. Fix or note each finding.

## Decisions
- Map `modern-world`: eras.md assigns it to Era 4 and it exists in src/engine/maps.ts.
- Questions must stand alone (the card rotates to any of the 10 at random).
- State folder named issue-13-era-4 so the parallel era sessions don't collide.
