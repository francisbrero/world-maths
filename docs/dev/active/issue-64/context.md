# Issue #64 context

## Decisions

- Worktree: accepted the session's worktree, branch feat/issue-64-widgets-2 from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- `madhava-pi` is the fast series π = √12 (1 − 1/(3·3) + 1/(5·3²) − …); `leibniz-pi` is 4 − 4/3 + 4/5 − …. The catalogue lists them as two series, and eras.md credits Madhava with π to 11 decimal places, which the √12 series reaches in 22 terms and the slow one never does in practice. decided by: eras.md
- graph-walk node x and y run 0 to 100 across and down a 10:7 drawing, the same 0 to 100 box tap questions use. decided by: default (contract: tap hotspots are in a 0 to 100 box)
- graph-walk: the player taps a starting point first, then only bridges touching where they stand are live. Degree badges show in interactive mode (odd ones filled terracotta) and are off in figures unless `showDegrees` is set, so a figure doesn't give away a tap question. decided by: default (catalogue: "degrees light up")
- graph-walk optional params added: `labelSide` per node and `showDegrees`. decided by: default (contract: widgets may add optional params)
- sequence-grower: `terms` is how far the player can step; the figure shows all of them; interactive starts at term 1. Caps per sequence keep the picture readable (fibonacci 20, pascal 12, partitions 8, bernoulli 12, primes 25). decided by: default
- Bernoulli numbers use B₁ = −1/2 and skip the zero odd ones (B₃, B₅, …), which the widget says in a line under the chips. decided by: default (modern convention)
- series-sum: a plot of partial sums against the number of terms, with the limit as a dashed terracotta line; slider (real range input) plus "Add a term"; 10 decimals and an "Off by" readout. The figure shows 12 terms. decided by: default
- signed-numbers: the total is drawn as unit tokens from zero (fortunes solid, debts hollow) with the last hop as an arrow; the player picks an operation and an amount (range slider) and presses "Work out a ○ b". onInteract fires on the first worked step. Operations default to all three. Optional `start` and `example` params. decided by: default
- No engine text names a person or place: series and sequences are shown by their formulas; labels come from params. decided by: REVIEW.md failure 1
- No committed gallery route: sibling widget sessions might add the same one. Screenshots come from an uncommitted gallery page. decided by: default (issue: "only if it's cheap")

## Gates

Gate 1: not asked (background session); requirements taken as written, size L (four widgets)
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: none. Base: main
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Background session, each widget self-contained; CLAUDE.md keeps plans short.
