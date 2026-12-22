# Issue #94 context

## Decisions

- Worktree: the session's agent worktree, branch feat/issue-94-unit-fractions from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- Params: `mode?: 'split' | 'rhind-circle'` as the issue names it (inside params, apart from the widget's interactive/figure mode prop). split takes `fractions?` (1 to 6, [num, den], 2 ≤ num < den ≤ 999) and `pieces?` (the figure's split); rhind-circle takes `diameter?` (1 to 99) and `takeAway?` (2 to 20). decided by: default
- Fractions stay as written: 6/10 is a loaf cut in tenths, not 3/5. decided by: default (the papyrus's loaf problems)
- The 2/n table is the 50 rows of Wikipedia's "Rhind Mathematical Papyrus 2/n table" (2/3 to 2/101); a test checks each row is distinct and sums exactly to 2/n. decided by: default
- Engine text says "the 2/n table", never the papyrus's name; the Thebes prompt and takeaway tie it to the papyrus. decided by: REVIEW.md failure 1
- Interactive split starts with 1/den offered (1/7 for 2/7), so the player meets the "all different" rule; after each add, 1/(k + 1) is offered. decided by: default
- At most 8 pieces; typed denominators up to 999999; sums in BigInt, so they are exact. decided by: default
- rhind-circle lets the player change k as well as the diameter: 1/9 is the closest of 1/2 to 1/20, which the widget says. decided by: default
- Thebes: Try it is the split mode (2/7, 2/13, 6/10); beat 2's formula visual becomes a split figure of 6/10 = 1/2 + 1/10. The circle stays on beat 3's Problem 50 artifact and three questions; the rhind-circle mode is unused in content for now. decided by: default (issue: "one beat figure or tap question, if it fits")
- `unit-fractions` is appended at the end of EXPLORABLE_KINDS, the registry and the catalogue table, to keep shared-file edits small. decided by: launch brief

## Gates

Gate 1: not asked (background session); requirements taken as written, size M
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: none. Base: main
Tracker: GitHub only, no Jira

PR: https://github.com/francisbrero/world-maths/pull/101

## Plan Review

Plan review: skipped. Under about 200 production lines of logic per CLAUDE.md's trimmed flow, one self-contained widget.

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: true
- [high] the circle readout showed rounded equalities that were false (8.89² = 79.01 for diameter 10) → fixed: a side with a short decimal shows exactly (8.75² = 76.5625); otherwise as a fraction with ≈, (80/9)² ≈ 79.01, and the side label reads ≈ 8.89. Tests added.
- [high] screenshots for both modes at both widths → in evidence/ and the PR body.
- [major] the registry was only tested by a count → fixed: a test that getExplorable('unit-fractions') is the widget.
- [major] no break run recorded → done: a wrong table row, a wrong biggest-fit formula and a wrong implied π each fail the suite.
- [major] the Take away stepper ran backwards → fixed: − takes away less (1/9 to 1/10), + takes away more.
- [minor] the table match depended on the order pieces were added → fixed, with a test.
- [minor] RHIND_2N_TABLE and 'rhind-circle' name a source in the engine → kept: the issue names the mode, the table is the widget's data, and no UI string names a place or person (reviewer agreed).

## Verification

- npm run verify: pass, 904 tests, on origin/main at 2d377a9.
- Browser: npx vite and playwright-core with local Chrome headless at 1280x800 and 390x844 (phone as a touch device at 2x, reduced motion). Gallery, both modes, both settings; Thebes beat 2 and Try it in the real card. No console errors (one 404 is the gallery page's missing favicon).
