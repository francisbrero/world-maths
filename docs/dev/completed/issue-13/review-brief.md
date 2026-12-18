# Handoff → REVIEW   (from P3, 2026-12-18T21:31:47.035Z, HEAD 25d230f)
## Target
Worktree: /Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-13-content-questions
Head: 25d230f3b61dbb5d182422baa4980bb6cb02a7dd
Base: main
Pending tasks: none
## Read first
Intent: Era 1 (Ancient) content for #13 as one JSON level, 6 locations × (3-paragraph card + 10 MCQs with hint and explanation), plus a content-track test for every non-placeholder level. No engine change.
/Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-13-content-questions/src/content/levels/02-ancient.json — the content
/Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-13-content-questions/src/content/levels/levels.test.ts — new describe.each block at the end
/Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-13-content-questions/docs/content/eras.md ## Era 1: Ancient — the source list
## Settled
Era 1 only; map modern-world (not ancient-world) until #6; keep placeholder, Ancient order 2; Story 1 added; plan approved. context.md ## Decisions.
## Done and verified
check: gate-pass: passed in 0s, recorded for tree 95714c9a0bf4a88dc53befb8b4cfcbf37a726df5 at 182a9164e41b582d91d5bc477491a9133c553cff: npm run check
test: gate-pass: passed in 2s, recorded for tree 95714c9a0bf4a88dc53befb8b4cfcbf37a726df5 at 182a9164e41b582d91d5bc477491a9133c553cff: npm test
pre-PR gate: gate-pass: passed in 2s, recorded for tree 3f5690d6f76203c7bc59a1514511e5d5ef8dea59 at 25d230f3b61dbb5d182422baa4980bb6cb02a7dd: npm run verify
Blind re-solve 60/60; MacTutor fact check 0 wrong, 22 imprecise (wording fixed or listed); roster 6/6 exact; src/engine diff empty.
## Open
Look hardest at facts and answer keys (REVIEW.md failures 3, 4).
## Do not
Re-raise round 1 findings (all fixed, see context.md ## Code Review).
Flag the modern-world map, the kept placeholder, or numeric options left in ascending order (deliberate).
## Size
L: 591 prod lines (JSON content), 1 file
## Evidence
### Test Evidence
- Story 1 — src/content/levels/levels.test.ts::"./02-ancient.json is a valid level" (existing) and "ancient level content > <location> follows the content-track rules" ×6 (new: 2–3 paragraphs, 10 questions, unique prompts, hint, explanation, distinct options) — `npx vitest run src/content/levels --reporter=verbose` — 14 passed, all 0–1 ms. gate-pass: passed in 2s, recorded for tree 649c6fab16dcf3e2ffd9c33fc4c5835ddd0287b9 at 71c6243509bddbf1e822cab2315a9b376db676bf: npx vitest run src/content/levels --reporter=verbose
### Story Evidence
- Story 1 — Vite `createServer` + `ssrLoadModule('/src/content/levels/index.ts')` (the module App.tsx imports), then `npm run dev` and `curl http://localhost:5173/src/content/levels/index.ts` — caller: the app's level module served by the dev server — observed: levels order=1 placeholder, order=2 ancient (map modern-world, 6 geographies); each of Babylon, Thebes, Alexandria, Syracuse, Kusumapura (Pataliputra), Jiankang (Nanjing) has its card title and date, paragraphs=3, questions=10, hints=10, explanations=10; the served index.ts imports ./02-ancient.json. Gap: App.tsx shows levels[0] and doesn't open cards yet (#4, #5, #7), so the Ancient cards can't be clicked in the UI today.
- Answers — blind re-solve by an independent agent (Sonnet, answer keys hidden): 60/60 picks match the keyed answers, and none had a second correct option. Minor notes, kept: Thebes/problems (MacTutor and eras.md say 87; some sources count 84 numbered problems), Thebes/older-text (1650 BCE is MacTutor's and eras.md's date; some modern sources say c. 1550 BCE), Syracuse/gap (fraction subtraction, about 1–2 minutes).
- Facts — independent agent vs the 9 cited MacTutor pages: 0 wrong facts; 22 imprecise or uncited. Fixed in a1 commit "tighten Ancient wording": Plimpton 322's smallest triple is 45, 60, 75 (not 3, 4, 5 itself); 2/3 "allowed" rather than "special sign"; Euclid "proves its results"; Goldbach "above 2"; Kusumapura "thought to be at or near Pataliputra, site uncertain"; rule gives "approximately" the circumference; letters (consonants + vowels) not syllables; sine table of half-chords; Zu Geng "also a fine mathematician"; 22/7 "approximate" vs 355/113 "precise"; bounds hint "differ only in the 7th decimal". Kept as true but not on the cited page (listed in the PR): YBC 7289 round shape, wedge signs, seked and granaries (Rhind problems 56–60), "most" in the British Museum (fragments in Brooklyn), Alexander founding Alexandria, Book I angle sum, Archimedes starting from hexagons, 22/7 still in use, Zu's record for about 900 years (until al-Kashi, 1424).
- Engine — `git diff --stat origin/main...HEAD -- src/engine` printed nothing.
- Roster — eras.md Era 1 vs level: 6/6 names in order, lat/lon exact (Babylon 32.54,44.42; Thebes 25.7,32.64; Alexandria 31.2,29.92; Syracuse 37.08,15.29; Kusumapura 25.59,85.14; Jiankang 32.06,118.8).
### Docs Impact
- docs/content.md — N/A: format unchanged; its "only base map today is modern-world" stays true.
- docs/content/eras.md — N/A: the level follows it; the map deviation (modern-world for now) is a recorded decision and goes in the PR body.
- storyline.md — N/A: no decision changes (decision 9 already says placeholders stay until the content track lands).
