# Issue #67 context

## Decisions

- Worktree: accepted the session's worktree, branch feat/issue-67-widgets-5 from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- Layout: each widget is an SVG drawing (shared by both modes) plus HTML controls below it in interactive mode, sized for the card panel (448px on a laptop, about 340px on a phone). decided by: default
- Figure mode returns the bare svg with a 3:2 viewBox around the drawing, so it fills a story beat's frame and a tap question's frame exactly (#75, #76). decided by: coordinator note
- diagonal-argument: `rows` is a count (3 to 8, rows drawn from a fixed seed so a figure never changes) or the rows themselves as strings. "Flip the diagonal" uses 0↔1 for binary and 5 (or 4 where the diagonal has a 5) for digits, so the new number avoids 0.0999… = 0.1000… ambiguity. Digits rows show "0." in front. decided by: default
- turing-machine: blank shown as an empty cell (□ in the rule table); a halting rule may "stay". add-one input is 1 to 8 binary digits, copy 1 to 4 ones, busy-beaver-2 starts on a blank tape only. Figure mode draws the middle step (or `step`). decided by: default
- turing-machine `bernoulli-steps`: not a tape machine. The same drawing shows a store of numbered cells (A, Σ, B₂, B₄…) and a five-line program; each step is one operation of the recurrence B₂ₘ = −(A₀ + A₁B₂ + A₃B₄ + …) with A₀ = −½·(2m−1)/(2m+1) and A₂ₖ₋₁ = 2m(2m−1)…(2m−2k+2)/(2·3…2k), the form used in the 1843 Notes. Modern numbering (B₂ = 1/6, B₈ = −1/30; the Notes call B₈ "B₇"). Default target B₈ (24 operations); `upTo` 2 to 10. decided by: default
- elliptic-curve: a and b are whole numbers from −10 to 10 (sliders); default view x −3..4, y −7..7, optional `view`. Rational points: every x = p/d² (d ≤ 4) in view with p³ + a·p·d⁴ + b·d⁶ a perfect square, in exact BigInt arithmetic. Points are tappable buttons when `showAddition`; the sum is drawn by chord (tangent for P = Q), third point and mirror; O for vertical lines. decided by: default
- fermat-search: a balance, xⁿ + yⁿ against zⁿ, squares of area xⁿ (cubes for n = 3). n from 2 to 5, maxValue 5 to 100. The interactive starts on 3, 4, 5 (n = 2); the figure shows 6³ + 8³ against 9³ (off by 1) unless `start` is given. A near miss tips the beam at least 1.5° so it never looks level. decided by: default
- No committed gallery page: other widget sessions would all add one. Screenshots come from a throwaway page that renders each widget in a box as wide as the card panel, and inside #75's figure frame. decided by: default

PR: https://github.com/francisbrero/world-maths/pull/79

## Gates

Gate 1: not asked (background session); requirements taken as written, size L
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: none. Base: main (rebased on #74, #75, #76)
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Background session; each widget is a self-contained folder and the shared change is four registry lines.

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: true
- [high] fermat "Closest z" forced z > y (1, 10, n=3 gave 11, not 10) → fixed: nearestZ takes minZ; only the near-miss search keeps z > y; test changed.
- [high] fermat "as close as whole numbers get" shown for gaps up to zⁿ/1000 → fixed: only for a gap of 1; test added (18³ + 20³ vs 24³, off by 8).
- [high] elliptic "Add two points for me" silently did nothing when no pair adds up inside the view → fixed: button disabled and the status says why; test added.
- [major] diagonal status counted diagonal places but said "rows" → fixed: "N of n diagonal places changed".
- [major] elliptic sum marker blocked taps on the point under it → fixed: pointer-events none on overlays.
- [major] elliptic `view` unbounded (search loop) → fixed: bounds within ±50; test added.
- [major] no deliberate-break record → answered: see Test Evidence.
Converged at: all fixed, no second round (fixes are local and each has a test)

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Test Evidence

- npm run verify: pass, 531 tests, after rebasing on origin/main at 9e423d7 (#76).
- Maths: add-one gives n + 1 for all 256 inputs up to 8 bits; copy gives 1ⁿ_1ⁿ for n = 1..4; the busy beaver halts after 6 steps with 1111; the Bernoulli program gives B₂…B₁₂ = 1/6, −1/30, 1/42, −1/30, 5/66, −691/2730; 2·(3, 5) on y² = x³ − 2 is (129/100, −383/1000) and 3·(3, 5) is (164323/29241, −66234835/5000211), both on the curve; every sum of found points lies on the curve for 7 curves; 52 Pythagorean triples with z ≤ 100; no solution for n = 3, 4, 5 up to 100; the |gap| = 1 cubes up to 150 are (6,8,9), (9,10,12), (64,94,103), (71,138,144), (73,144,150).
- Deliberate breaks, each failing the suite: binary flip returning the same symbol; the busy beaver's B-blank rule moving right; the Bernoulli denominator product one short; the chord formula's sign; dropping the gcd(p, d) = 1 check; triples with ≤ for =; onInteract without its once-guard.

## Story Evidence

- npx vite, playwright-core driving local Chrome headless at 1280x800 and 390x844 (phone as a touch device: taps). A throwaway page renders each widget in a box as wide as the card panel. Interactive runs: taps on diagonal places, Step/Run on four programs, picking P and Q, n = 3 and "Find a near miss"; onInteract fired once in each. Keyboard run: Tab + arrows + digit keys on the diagonal row, Tab/arrows/Enter on curve points, arrow keys on a range input. Figures checked inside #75's 3:2 frame: the svg is exactly the frame's size for all four (447x298 laptop, 295x197 in the narrow phone box). evidence/*.png

## Docs Impact

- docs/game-cards.md: N/A. The catalogue params are kept; optional params added per widget (allowed by the contract) are documented in each validate.ts.
- storyline.md: N/A, no decision changes.

## Size

Measured: L, about 1,800 TypeScript lines and 840 CSS lines across the four widget folders, 10 lines in the registry, 490 test lines. source: numstat
