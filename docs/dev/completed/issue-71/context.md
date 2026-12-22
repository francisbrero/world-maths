# Issue #71 context

## Decisions

- Branch feat/issue-71-game-cards-era-3 from origin/main in the session's own worktree (no EnterWorktree, per the launch brief). decided by: user brief
- Explorables: Bologna complete-square (x² + 6x = 16), Edinburgh log-scale (1 to 10, 2 × 3), Leiden coordinate-plot circle, Toulouse probability-sim problem of points (first to 3, 2–1, 64 pistoles: Pascal's own example), Cambridge coordinate-plot parabola with area, Paris series-sum leibniz-pi. Paris takes the series rather than a third coordinate-plot so the three calculus-era places don't repeat one widget; the series is credited as the Madhava–Leibniz series. decided by: default (catalogue's Suggested places)
- Four beats per place, four visual kinds per place. Title pages and letters show real wording (Ars Magna, Descriptio, Discours de la Methode, Principia, Nova Methodus; Pascal's letter of 29 July 1654). decided by: default
- Converted to new types while keeping ids (same question): solve-cubic, thirty-years, minus-times-minus, log-1000, ten-to-the-seven, distance, name, points-share, total-seven, triple-distance, slope, year, to-print. decided by: contract (stable ids)
- Dropped to make room for new questions: where-written, divide, hobby, point, three-tosses, points-three, double-mass, lucasian, product-rule, why-paris. Their facts stay in the beats. decided by: default
- Portrait years follow MacTutor's Quick Info: Newton 1643–1727 (Gregorian; 1642 in the Julian calendar England used). decided by: default (source)

## Gates

- Plan review: skipped (background session, short plan)
- Gate 1 / Gate 3: not asked (background run; decisions listed for the PR)
- Tracker: GitHub only
- CI: none; `npm run verify` is the gate

## Code Review

### Round 1 (hg:code-reviewer, external codex hg; MATERIAL_FINDINGS: true)
1. [high] npm test doesn't enforce the per-place game card rules (explorable present, 3 non-choice, 2 new types, 2 visual kinds) → not in this PR: levels.test.ts is shared by the five parallel era sessions and the other eras are still in the history format until their PRs land; follow-up issue suggested. All six places meet the rules (counted by script).
2. [major] Cambridge beat 2 shading clipped at y = 5 with area [0, 3] → fixed: area [0, 2], alt updated.
3. [major] triple-distance fill took a fraction as text → fixed: asks "divided by what number?", answer 9.
4. [major] Cambridge takeaway wrong once a, b, c move → fixed: "For y = x², …".
5. [minor] Paris takeaway was two sentences → fixed: one sentence.
6. [minor] committee, leibniz-years and double-six tested facts no beat carried → fixed: Paris beat 4 names the 1713 report; Toulouse beat 2 names the double-six dice problem.
7. [minor] Bologna takeaway read as a historical method → reworded as maths (the formula reduces the cubic to a quadratic); flagged in the PR.

### Blind re-solve (independent Sonnet agent, keys hidden)
60/60 match, no second defensible answer. Flags: notebook ("none survive", kept: MacTutor and the earlier fact check), who-started (kept: eras.md note), newton-years prompt said "moments of Newton's life" though fluxions were printed after his death → reworded.

## Story Evidence

- npm run verify: 65 test files, 865 tests, build OK
- Browser (playwright-core, local Chrome, npm run dev): every beat, Try it (with "Show me"), and every non-choice question of all six places at 1280x800; Leiden, Toulouse and Cambridge also at 390x844. No console errors. Tap hotspots measured on screen at the intended percentages; 44px on a phone, 45 to 54px on a laptop.
