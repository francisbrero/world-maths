# Plan: issue #13, Era 3 (Renaissance and early modern) content

## Summary
Add `src/content/levels/03-early-modern.json`: Era 3 from docs/content/eras.md, six locations (Bologna, Edinburgh, Leiden, Toulouse, Cambridge, Paris). Each gets a card (title, date, 2–3 paragraphs keeping the eras.md Note) and 10 multiple-choice questions with a hint and an explanation. Part of #13; one PR per era.

## Phases
- Phase 1: the level file. `id: "early-modern"`, `order: 3`, `period: "c. 1450 to 1700"`, map `early-modern-world` if #30 has added it to src/engine/maps.ts on origin/main at push time, else `modern-world`. Names and lat/lon exactly as eras.md.
- Phase 2: content checks tests can't do: roster vs eras.md, blind re-solve of all 60 questions by an independent agent, MacTutor fact check by an independent agent. Record results in context.md.
- No test change: levels.test.ts already runs the content-track rules on every non-placeholder level. No engine change.

## Gates
`npm run verify` before push. Order 3 collides with `03-ancient.json` until #26 renumbers Ancient to order 1; if that is the only failure, push with SKIP_PRE_PR_GATE=1 and wait for #26.

## Size
L by line count (about 590 lines of JSON content, 1 file); no code.
