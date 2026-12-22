# Issue #66 context

## Decisions

- Worktree: accepted the session's worktree, branch feat/issue-66-widgets-4 from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- angle-sum shows one surface at a time, picked with buttons that carry each surface's current sum, so the comparison stays on screen; each surface keeps its own triangle. decided by: default (a 448px panel is too narrow for two live drawings side by side)
- angle-sum readout: whole degrees by largest remainder, so the shown angles always add up to the shown total (each is its own floor or ceiling). Flat paper says "exactly 180°"; the curved surfaces say how far from 180°. decided by: default
- angle-sum refuses moves that bring two corners within 0.14 of each other or open any angle to 170° or more (three corners on a line read 0° + 0° + 180°). decided by: review round 1
- angle-sum button alternative to dragging: pick a corner (A, B, C) and nudge it with four arrow buttons; arrow keys on a focused corner too. decided by: issue ("draggable things have a button alternative"), review round 1
- The hyperbolic surface is the Poincaré disc; the sphere is seen orthographically, corners on the front half. decided by: default (catalogue: "hyperbolic disc")
- constructible-polygons: maxN 4 to 1000 (3 leaves nothing to slide, so onInteract could never fire); highlight optional, 1 to 4 numbers between 3 and maxN, shown as jump buttons and drawn in the figure. Figure default: 5, 7 and 17. decided by: default, review round 1
- constructible-polygons explains the verdict per factor (powers of 2 free; a Fermat prime once; any other odd prime p fails because p − 1 is not a power of 2) and states the rule without naming people (REVIEW.md 1). decided by: default
- symmetry-shuffle "roots-of-unity" means the roots of xⁿ = 1 with the moves ζ → ζᵏ (k sharing no factor with n): the swaps that keep every equation between the roots true. Optional n, 3 to 12, default 5. The triangle and square already cover turns and flips, so the roots variant shows the algebraic group. decided by: default (catalogue: "swap roots", Paris (Galois))
- symmetry-shuffle buttons: Turn and Flip for a polygon (the generators), every non-identity ζ → ζᵏ for the roots. The status names the single move a sequence equals; the found list shows every arrangement reached. decided by: default
- Figure modes draw on a 3:2 viewBox, so they fill a story beat's or tap question's 3:2 frame exactly and hotspot percentages map straight onto the drawing. decided by: coordinator (#62 and #68 frames)
- Visual.css: the beat frame's figure cell gets `grid-template: 100% / 100%` so a widget's height: 100% resolves (a square figure overflowed on phones). One line in a file #62 owns. decided by: default
- No committed gallery page: a local, uncommitted one was used for screenshots, to avoid conflicts with the other widget sessions. decided by: issue ("only if it's cheap")
- Registration tests stay in each widget's own suite instead of one shared parametrized test, to keep the shared index.test.tsx free of conflicts with four parallel widget sessions. decided by: default (review finding 7 declined)
- docs/game-cards.md not changed: the catalogue allows optional params, and validate() error messages give the bounds. decided by: default

PR: https://github.com/francisbrero/world-maths/pull/77

## Gates

Gate 1: not asked (background session); requirements taken as written, size L
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: none. Base: main (rebased on #74, #75, #76)
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Background session, short plan; CLAUDE.md keeps plans short.

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: true
- [high] corners had no button alternative to dragging → fixed: corner picker and arrow buttons, with a test
- [major] collinear corners read 180° with a "just under/over" verdict → fixed: tryMove refuses any angle ≥ 170°, unit-tested on all three surfaces
- [major] figure turn arrow swept 80° but was labelled 120°/90° → fixed: sweep is 360/n, test measures it
- [major] live region silent on flat paper → fixed: it reads each angle, test checks a flat move is announced
- [major] maxN 3 made onInteract unreachable → fixed: maxN from 4
- [major] hollow "corners can't meet" test → fixed: replaced by tryMove unit tests (seen failing with each guard removed)
- [major] registration test repeated in three suites → declined: see Decisions
- [major] no red-on evidence → answered: see Test Evidence
Checked and passed by the reviewer: hyperbolic angles (Möbius), geodesic arcs, sphere tangents, rounding, Gauss–Wantzel test and texts, dihedral group and flip names, σ_k on roots, no people named, reduced motion, scope.
Converged at: fixes are small and each has a test; no second round

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Test Evidence

- npm run verify: pass, 578 tests, after rebasing on origin/main 9e423d7 (#74, #75, #76).
- Maths checked against independent formulas: hyperbolic equilateral cot(α/2) = √3 cosh R, right triangle tan A = tanh a / sinh b, isometry invariance, sphere octant 270° and Girard against the solid-angle formula; constructible n ≤ 1000 against "φ(n) is a power of 2" and the known list to 100; groups closed with identity and inverses, reachable from the buttons, every move an isometry with the named axis, roots moves keep products.
- Red on (each mutation run, each made tests fail): compose order swapped (1); hyperbolic angle measured as flat (8); a Fermat prime allowed twice (4); flip axis sign flipped (3); onInteract unguarded (1); collinear guard removed (1); corner-gap guard removed (1); live text without the angles (2); turn arc sweep wrong (1).

## Story Evidence

- Local uncommitted gallery page, playwright-core driving local Chrome headless at 1280x800 and 390x844 (phone as a touch device): each widget in both modes. evidence/{laptop,phone}-<kind>-{interactive,figure}.png
- In the real card (level file edited locally for the screenshots only): Try it steps, figure beats and tap questions. evidence/card-*.png. The tap shot's hotspots, computed from the 3:2 viewBox, sit on corners 1 and 3.
- Checked in Chrome: Tab to a corner and arrow keys move it, with a focus ring; a CDP touch drag moves a corner without scrolling the page; the range input takes arrow keys and End; under reduced motion the token transition is 0.01ms (0.42s otherwise); onInteract fires on the first change; the live region reads the new values.

## Docs Impact

- docs/game-cards.md: N/A (optional params allowed by the contract; bounds in validate messages, listed in the PR).
- storyline.md: N/A, no decision changes.

## Size

Measured: L, prod about 1,600 lines across three widget folders (of which about 720 CSS), tests about 810, registry 8, Visual.css 2. source: numstat
