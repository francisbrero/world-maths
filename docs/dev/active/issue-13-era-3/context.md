# Issue #13 context (Era 3)

## Decisions

- This run writes Era 3 only; PR says "Part of #13" (coordinator brief, 2026-12-19)
- State folder is `issue-13-era-3`, not `issue-13`: four era sessions run in parallel and `docs/dev/completed/issue-13` already holds Era 1's record
- Level id `early-modern`, title "Renaissance and early modern" (eras.md heading), period "c. 1450 to 1700" (eras.md, written like the Ancient level's "c. 3000 BCE to 500 CE")
- No new test: levels.test.ts already applies the content-track rules to every non-placeholder level
- Questions rest only on claims in the cited MacTutor pages; a few hints use well-known facts not on them (listed in the PR)

## Gates

- Blockers: #11, #12 merged
- Base: main

## Story Evidence

- Roster: eras.md Era 3 vs level, 6/6 names in order, lat/lon exact (Bologna 44.49,11.34; Edinburgh 55.95,-3.19; Leiden 52.16,4.49; Toulouse 43.6,1.44; Cambridge 52.21,0.12; Paris 48.86,2.35)
- npm run verify with order temporarily set to 9 (to step around the order-3 collision with 03-ancient.json): check, 103 tests, build all pass, including "early-modern level content > <location> follows the content-track rules" x6
