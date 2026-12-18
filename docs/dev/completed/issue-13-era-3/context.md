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
- npm run verify at order 3, after rebasing on origin/main (#33 moved Ancient to order 1, #34 added Medieval at order 2): check, tests and build pass, including "early-modern level content > <location> follows the content-track rules" x6
- Blind re-solve (independent Sonnet agent, keys hidden): 60/60 match, no second defensible option, none needs a calculator
- MacTutor fact check (independent Sonnet agent, 10 pages): 0 wrong facts; imprecisions fixed in "tighten era 3 wording" (del Ferro's case x³ + mx = n; Bombelli wrote while the Val di Chiana work was paused; "Cartesian geometry", today's x–y grid flagged as today's notation; Fermat "spare time" and the counting method dropped; Lincolnshire not Woolsthorpe; Newton Warden then Master of the Mint; ∫ with limits is today's notation; the Fermat's Last Theorem question replaced by a probability one)
- Engine: git diff --stat origin/main...HEAD -- src/engine is empty

## Code Review

### Round 1 (hg:code-reviewer, external codex hg; MATERIAL_FINDINGS: false)
1. [high, out of scope] Leiden and Cambridge pins nearly overlap on the world map → not this PR: #29 (crowded pins) covers it; noted in the PR.
2. [major] margin (Toulouse) and hobby (Edinburgh) are off the main breakthrough → kept: both are in the cards; the third off-topic Toulouse question was already replaced.
3. [major] stale evidence line (order 9 run) → fixed: verify re-run at order 3.
