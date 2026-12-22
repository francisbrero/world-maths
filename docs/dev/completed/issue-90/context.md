# Issue #90 context

## Decisions

- Branch fix/issue-90-figures-2 from origin/main in the session's own worktree (no EnterWorktree, per the launch brief). decided by: user brief
- complete-square `accent` (the issue's first name), figure only, default true. false fills the corner like the rectangles and draws the "x + b/2" side label in muted ink. decided by: default
- constructible-polygons `showVerdict`, figure only, default true (named like showArea, showDegrees, showTable). false also drops the solid/dashed split, the compass marks and the verdict in the figure's aria-label, which give the answer away as much as the captions do. The polygons keep their places. decided by: default
- graph-walk: names in figures sit TAP_RING + 1 units from the dot. TAP_RING is a 44px ring at a 340px-wide figure (a 390px phone shows it 358px wide). Without labelSide, the first of above/below (nearer edge first), right, left that fits, stays off the lines and off other rings. Then ring-clear, then fits. Interactive keeps names close. decided by: default + code review
- coordinate-plot figure: x from −7.5 to 7.5, y from −5 to 5, edge to edge in a 600 × 400 viewBox. Lettering 21 to 22 units, 11.5px on a 360px phone. Interactive unchanged. decided by: default (issue: wider window) + code review (narrow phones)
- Era 3's two coordinate-plot tap questions get hotspots moved to the new window: (x, y) is at 50 + 20x/3 % across, 50 − 10y % down. decided by: required by the window change
- No content adopts accent or showVerdict yet. decided by: default (scope)

## Gates

- Plan review: skipped (background run, short plan)
- Gate 1 / Gate 3: not asked (background run; decisions listed for the PR)
- Tracker: GitHub only
- CI: none; `npm run verify` is the gate

## Code Review

Round: 1/1
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: true (only for evidence not yet attached, which is in the PR)
- [high] screenshots → in evidence/ and the PR body
- [major] coordinate-plot lettering under 11px on a 360px phone → 21 units (11.5px at 328px)
- [major] graph-walk fallback could put a name in another dot's ring → ring clearance now beats line clearance; test fails on the old code
- [major] unlabelled nodes lost their lower-half badge corner → restored
- [major] two repeated tests → dropped

## Test Evidence

- `npm run verify`: check, 907 tests, build pass, after rebasing on origin/main at 63fab13 (#97, #98, #99, #100 merged).

## Story Evidence

`npm run dev`, playwright-core driving local Chrome headless, 2x, reduced motion. A local page (not committed) drew every content figure of the four widgets through the real `Visual` and `TapQuestion` components at the card's frame width: 448px at 1280x800 and 358px at 390x844. "Before" is origin/main's code and content; "after" is this branch. Font sizes read in the browser: coordinate-plot ticks went from 7.8px to 12.5px at 358px, and are 11.5px at 328px. evidence/*.png

## Docs Impact

docs/game-cards.md: the complete-square, coordinate-plot, constructible-polygons and graph-walk rows, and the graph-walk note on labelSide.
