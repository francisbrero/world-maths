# Issue #40 context

## Decisions

- Branch fix/issue-40-pin-spacing from origin/main in the session's own worktree (no EnterWorktree, per the launch brief). decided by: user brief
- Nudge pins that are too close apart along the line between them, just enough; no zoom change, no cluster dot. decided by: default (issue: the simplest that works for every era)
- Rings keep 4px of map between them (spacing = dot + 2 x 3.5px ring + 4px), so a hovered, focused or open pin doesn't touch its neighbour either. decided by: code review round 1
- No leader lines: every nudge stays under the pin's own ring, so they never showed. The content test fails if a nudge ever leaves a true spot uncovered. decided by: code review round 1
- Labels and region-name hiding count the 3.5px ring as part of the dot. Labels now sit 4px off their own ring (was 0.5px). decided by: default
- Four more label spots (above and below, flush with the dot's left or right edge). Without them, era 4 on a phone leaves London's name off the map. decided by: default
- A label must sit 2px nearer its own dot than any other (was: nearer at all). decided by: code review round 1
- Content test at today's real map widths, 896px (1280x800) and 358px (390x844); #47/#48 changed the page padding since #39 measured 888/324. decided by: default

## Gates

- Plan review: skipped (CLAUDE.md, about 120 production lines)
- Gate 1 / Gate 3: not asked (background run; decisions listed for the PR)
- Story pre-flight: pass, no stories (acceptance criteria only)
- Blocked by #48: merged as #53
- Tracker: GitHub only
- CI: none; `npm run verify` is the gate

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
Reviewed head: c4c5618 (before the #46, #49 and #41 rebases)
MATERIAL_FINDINGS: true
- [high] spacing ignored the highlighted pin (scale 1.15, 4.5px ring): 0.18px overlap on a laptop while hovered → DOT_GAP 3 to 4; content test checks the highlighted case
- [major] Halle label tied with Königsberg's dot by 0.006px on the estimated era 4 phone layout → engine needs a label 2px nearer its own dot (CLEAR); test asks for 0.5px
- [major] leader lines always hidden under their own pin → removed; content test checks each nudge stays under the ring instead
- [major] tests took the ring size from production constants → content test copies the CSS ring and hover sizes itself; exact pinSize assertion dropped
- [major] Codex: Göttingen label nearer Königsberg with real widths → not reproduced by the reviewer; headless Chrome measures clean

Round: 2/2
Reviewer: in-model (self), after the fixes and the rebase on #41 (#56)
Reviewed head: see PR
MATERIAL_FINDINGS: false

## Test Evidence

Each new check was seen failing on a deliberate break (reverted after):
- spreading off → 11 fail (content dot spacing on every era with a close pair, spread unit tests, WorldMap nudge test)
- DOT_GAP back to 3 → content "highlighted" check fails on the era 4 laptop
- the four new label spots removed → labels flush-spot test fails
- CLEAR 0 → content "clearly nearer its own dot" fails on phone and laptop
- WorldMap passing the bare dot, not the ring-inclusive size → WorldMap close-labels test fails
- pins drawn at their true spot, not the nudged one → WorldMap nudge test fails
- npm run verify: check, 250 tests, build pass on top of origin/main 3b207f6 (#56)

## Story Evidence

`npm run dev`, playwright-core driving local Chrome headless, every level at 1280x800 (896px map) and 390x844 (358px map), measured with getBoundingClientRect (evidence/):
- After: closest rings 4px apart on every level where pins were nudged (era 4 laptop; eras 1, 2, 4, 5 phone); no label overlaps another label, touches another pin's ring, sits nearer another dot than its own, or leaves the map; no visible region name under a pin, a label or cut by the edge.
- Before (origin/main 3b207f6, evidence/before-*): rings overlap on era 4 laptop (-0.2px) and on the phone for eras 1 (-2.9), 2 (-4.6), 4 (-10.3, plus Göttingen and Halle labels on each other's rings) and 5 (-2.1).

## Docs Impact

- docs/content.md: "Pins on the map" updated (nudging, what npm test checks)
- storyline.md: N/A

## Size

S/M, from numstat:
13	10	docs/content.md
66	14	src/content/levels/levels.test.ts
4	2	src/engine/WorldMap.css
46	6	src/engine/WorldMap.test.tsx
26	8	src/engine/WorldMap.tsx
14	0	src/engine/labels.test.ts
14	3	src/engine/labels.ts
82	0	src/engine/spread.test.ts
55	0	src/engine/spread.ts