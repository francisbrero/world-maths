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

## Plan Review

Plan review: skipped. Under about 200 production lines of logic per CLAUDE.md's trimmed flow, one self-contained widget.
