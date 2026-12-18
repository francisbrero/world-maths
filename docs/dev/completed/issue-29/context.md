# Issue #29 context

## Decisions

- Worktree: accepted the session's worktree, branch feat/issue-29-crowded-pins from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- Frame computed from the level's locations; no `view` field in the level file. decided by: default (brief: simplest fix that works for all eras; field only if needed)
- Label placement that avoids collisions, on top of the frame. decided by: default (zoom alone can't separate Göttingen/Halle or Cambridge/Leiden at phone width)
- A region name under a pin's dot or a label that can't avoid it is hidden. decided by: default
- Phones (under 600px): labels 0.75rem, dots 0.9rem. decided by: default
- MAX_ZOOM 8, margin 15% per side. decided by: default

## Gates

Gate 1: not asked (background session); requirements taken as written, size M
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: none. Base: main
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Background session, short plan; CLAUDE.md keeps plans short.

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
Reviewed head: 9445e936df314314b0fbea203000f23868b0c7d2
MATERIAL_FINDINGS: false
- [major] [test] collision assertions reuse labels.ts overlap, a shared oracle → fixed in 199ed17: tests use their own edge-comparison intersects; red on overlap ignoring y (1 fails) and ignoring x (3 fail)
- [major] [test] layout tests at width 960 make the px scale 1 → fixed in 199ed17: both run at 324px, pins about 10px apart vertically; red on pin scale dropped (2 fail), region getBBox scale dropped (1 fails)
- [major] [test] frame test checks identity → fixed in 199ed17: compares scale and translate
- [minor] [test] screens table copies CSS sizes → fixed in 199ed17: comments in WorldMap.css and the test name each other

Round: 2/2
Reviewer: in-model (self, test-only fixes)
Reviewed head: 199ed17
MATERIAL_FINDINGS: false
Converged at: 199ed17

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Test Evidence

- frame.test.ts: world view with no places; zooms in on close places and keeps them 15% clear of the edges; whole world when places span it; at most MAX_ZOOM, centred on one place; never past the map edge. Red on: zoom removed (3 fail, including the Ancient phone content test); edge clamp removed (2 fail).
- labels.test.ts: lone label right and centred; moves inside at the right edge; side-by-side pins clear; a crowded six-pin cluster clear and inside; no label nearer another dot than its own; avoids a soft box; coveredBy flags boxes under a label or dot. Red on: only the right spot offered (11 fail); misleading penalty off (1); soft cost off (1).
- WorldMap.test.tsx: pins round-trip through the frame on both base maps and sit inside the map; labels of close pins placed apart with a faked layout; a region name under a pin is hidden. Red on: offsets not applied (1); hide removed (1). Keyboard test unchanged and passing.
- levels.test.ts: every level's labels fit on a laptop (888px map) and a phone (324px map) with estimated widths. Passes for all five real levels (01 to 05).
- npm run verify: pass, 157 tests, after rebasing on origin/main at 18e3c3c (all five eras, and the medieval-world and early-modern-world base maps from #38). WorldMap.css conflict with #38 resolved by keeping both: #38's theme rules, then this change's pin and label rules.

## Story Evidence

- After rebasing on origin/main with all five era levels (01 to 05) and #38's base maps (re-shot): `npx vite --port 5229`, playwright-core driving local Google Chrome headless at 1280x800 (888px map) and 390x844 (324px map), every level. Measured with getBoundingClientRect: no label overlaps another label, another pin's dot, a visible region name or the map edge, on every level at both widths. Real clusters: Babylon/Alexandria/Thebes (era 1), Baghdad/Maragheh (era 2), Cambridge/Leiden/Paris (era 3), Göttingen/Halle and London/Paris (era 4), Cambridge/Vienna/Moscow (era 5).
- Only remaining issue: on a phone, the Göttingen and Halle dots (2 degrees apart) touch in era 4, and with the dots overlapping, the Göttingen label (below right) sits nearer the Halle dot. Labels themselves don't overlap.
- Region names hidden: Ancient laptop Egypt (under the Thebes dot); Ancient phone Egypt, Mesopotamia, Persia, India, China. Era 2 (medieval-world) and era 3 (early-modern-world): no region name covered. At era 3's zoom, early-modern-world's region names fall outside the frame; at era 2's, names near the map edge are cut off (e.g. "MONGOL EMP"). Eras 4 and 5 use modern-world, which has no region names.
- Clicking the "Thebes" label opens the Thebes card at both widths; Tab reaches the Babylon pin and Enter opens its card at both widths.
- Screenshots: evidence/{laptop,phone}-{ancient,medieval,early-modern,18th-19th-centuries,20th-century}.png

## Docs Impact

- docs/content.md: new "Pins on the map" section.
- storyline.md: N/A, decision 4 (map per level) still holds; framing is how the map is drawn.
- AGENTS.md, REVIEW.md: N/A.

## Size

Measured: M, prod 272 lines in 4 files (labels.ts 131, WorldMap.tsx 75, frame.ts 33, WorldMap.css 30), tests 249 lines, docs 14. source: numstat

## Worktrees

/Users/francis/world-maths/.claude/worktrees/agent-a6fc7450dd6645c21 · feat/issue-29-crowded-pins (own, accepted; created by the launching session)

## Implementation Summary

### What changed and why

- src/engine/frame.ts: per-level projection framed on the level's locations.
- src/engine/labels.ts: label placement and covered-box check, pure functions.
- src/engine/WorldMap.tsx / .css: framed drawing, measured label placement, hidden covered region names, phone sizes.
- Tests and docs as above.

### Review findings accepted as-is

### Unresolved / deferred findings

- Era 4: Göttingen and Halle dots touch on a phone, and the Göttingen label reads as Halle's there. Follow-up, not this issue.
