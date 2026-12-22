# Issue #64 context

## Decisions

- Worktree: accepted the session's worktree, branch feat/issue-64-widgets-2 from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- `madhava-pi` is the fast series π = √12 (1 − 1/(3·3) + 1/(5·3²) − …); `leibniz-pi` is 4 − 4/3 + 4/5 − …. The catalogue lists them as two series, and eras.md credits Madhava with π to 11 decimal places, which the √12 series reaches in 22 terms and the slow one never does in practice. decided by: eras.md
- graph-walk node x and y run 0 to 100 across and down a 3:2 drawing, the figure frame's shape, so a tap hotspot at a node's x and y sits on it. decided by: coordinator (#68: hotspots are percentages of the 3:2 frame, figures must fill it)
- Every figure is one 3:2 SVG with height 100%: it fills #62's 3:2 frame with no letterboxing. Sequence pictures and the number line sit centred inside it. decided by: coordinator (#62, #68)
- src/engine/visuals/Visual.css: this branch had set `.visual__figure` to `grid-template: 100% / 100%` (its auto row kept a widget's percentage height from resolving, so tall figures were cropped). #80 landed the same line first; the rebase kept main's. No change to that file remains here. decided by: default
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

PR: (see pr-body.md)

## Plan Review

Plan review: skipped. Background session, each widget self-contained; CLAUDE.md keeps plans short.

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: true
- [high] signed-numbers with only multiply started at 0, so every product stayed 0 → fixed: a multiply-only line starts at 1, validate rejects start 0 with multiply alone, test added.
- [major] graph-walk: a blocked edge's hit stroke could sit over a live edge and swallow taps → fixed: only live edges take pointer events.
- [major] series-sum "Off by" was one unit off in the last decimal after 1000 Leibniz terms (double drift about 2e-13) → fixed: compensated (Neumaier) sums, and the gap is taken against π and π²/6 split into a double and its remainder; test pins 0.0009999998 and shows the plain double sum gives 0.0009999997.
- [major] signed-numbers: end labels could crowd a neighbouring label (range [-16, 16]) → fixed: labels placed ends and zero first, then skipped when within 16 units of one already placed; tested on five ranges.
- [major, below bar] no proof the tests catch breakage → answered: deliberate breaks listed under Test Evidence.
- [major, below bar] the registry and placeholder tests repeat in the four component suites → declined: each widget folder stays self-contained, as the sibling widget sessions' folders are.
- Checked and passed by the reviewer: the Euler rule, Fibonacci tiling and spiral, Pascal, partitions, Bernoulli (BigInt), primes, both π series and their term labels, signed wording; no engine text names a person or place.
Converged at: fixes verified by tests; no second round (all findings were specific and are covered by new tests).

## Test Evidence

- npm run verify: pass, 857 tests, after rebasing on origin/main at 6984980 (#74 to #80). In-card screenshots retaken on that base.
- Maths, computed and checked against independent values: Königsberg degrees 5, 3, 3, 3 and no walk over all seven bridges, both by the degree rule and by trying every walk from every start; an eighth bridge between two odd banks makes a walk exist; the house graph in one stroke; disconnected graphs. Fibonacci squares fill an F(n) by F(n + 1) rectangle with no overlap and the spiral joins up; Pascal rows equal C(n, k) and sum to 2^n; partitions listed equal p(n) counted (1, 2, 3, 5, 7, 11, 15, 22, 30, 42; p(100) = 190569292); Bernoulli B12 = −691/2730, B20 = −174611/330, odd ones 0; the 25 primes below 100. Leibniz sums 4, 8/3, 52/15 and within 4/(2n + 1) of π; the √12 series reaches π to 11 decimals at 22 terms (not 21); 1/2 + … leaves exactly 1/2ⁿ; Basel leaves between 1/(n + 1) and 1/n. Brahmagupta's rules: debt minus debt, debt times debt, zero minus a debt, never −0.
- Interaction: start, cross, blocked bridges, stuck, done, undo, start again, Enter and Space with focus kept on a live control, onInteract once; Next and Back with bounds; slider and Add a term; operation buttons, amount slider, out-of-range refusal; figure mode has no controls, is aria-hidden and 3:2; bad params fall back to the placeholder.

- The tests catch breakage. Each break below was made on purpose, the suite run, then reverted:
  - Euler test without the connectedness check → "needs the edges to be connected" fails.
  - Bernoulli recurrence with the sign dropped → "computes the numbers exactly" and the Bernoulli component test fail.
  - Subtraction as addition → four signed-numbers maths tests and "adds a debt, then takes a debt away" fail.
  - No focus move after a keyboard step → "works from the keyboard and keeps focus on something that can act" fails.
  - √12 series with 3^(k+1) for 3^k → "22 terms give π to 11 decimal places" fails.
  - Fibonacci spiral starting two turns later → no test fails, and none should: it is the same tiling turned 180 degrees.
- Empty params {} render the placeholder in both modes for all four widgets.

## Story Evidence

- npx vite and playwright-core driving local Chrome headless at 1280x800 and 390x844 (phone as a touch device at 2x), reduced motion on.
- Each widget in both modes from an uncommitted gallery page that mimics the card panel and the 3:2 figure frame: evidence/{laptop,phone}-{graph-walk,fibonacci,madhava,signed}-{interactive,figure}.png, phone-{pascal,partitions,bernoulli,primes}-interactive.png.
- In the real card, with explorables, figure beats and a tap question added to the Ancient level locally for the screenshots only (restored after): Try it (laptop-card-try-it-graph-walk, phone-card-try-it-signed-numbers), figure beats in #62's frame (laptop-beat-figure-primes, phone-beat-figure-signed-numbers), and a tap question over the bridges (laptop-tap-graph-walk, phone-tap-graph-walk). The four hotspot buttons' centres equal the four node dots' centres to the pixel at both sizes. Every figure's SVG measured 447x298 (laptop) and 358x239 (phone), the frame's size.
- Keyboard: Tab reaches the start points, Enter starts, focus moves to the first live bridge, Enter crosses, Tab moves to the next live bridge with a visible halo (laptop-graph-walk-keyboard.png).
- No console errors.

## Docs Impact

- docs/game-cards.md: widget notes for the four widgets (coordinates, optional params, caps, the two π series, figure mode).
- storyline.md: N/A, no decision changes.
