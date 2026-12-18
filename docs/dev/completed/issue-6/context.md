# Issue #6 context

## Gates

Blockers: READY (#5 closed, PR #20 merged)
Base: main (rebased on origin/main at f6015fb, after #20, #21, #23, #24)
Tracker: no Jira line, skipped
Plan review: skipped (CLAUDE.md, under about 200 lines)

## Decisions

See plan.md → Decisions (all assumed defaults; the session could not ask the user).

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer (external, codex hg)
MATERIAL_FINDINGS: false
- [major] [test] App test did not guard the remount the fade needs → fixed: asserts a new .world-map element after Next level; red on removing key={level.id}
- [major] [test] no red record for the known-map and region-placement guards → fixed: mutants recorded below
- [major] [boundary] getBaseMap found inherited keys ("constructor") → fixed: Object.hasOwn; red recorded
- [minor] region names too small (8px) and overlapping pins → fixed: 10px, positions moved, no two region names overlap (getBBox check in Chrome); pins still cover some names where pins cluster (accepted, pins sit on top by design)
- [minor] "Carthage" a city among regions, Egypt label too far south → fixed: Carthage replaced by Italy, Egypt moved to 25.5°N (Thebes/Luxor latitude)
- [minor] ancient map is today's land with a parchment tint → accepted: no permissively licensed historical-borders data (historical-basemaps is GPL-3.0)

## Test Evidence

- WorldMap draws modern-world (countries, no graticule, no region names) and ancient-world (land shapes, graticule, region names equal to the map data) — src/engine/WorldMap.test.tsx — pass; red on: region names not rendered
- Region names placed from lat/lon (projection round trip) — pass; red on: lat and lon swapped
- Pins placed from lat/lon on both maps — pass
- Every level names a known base map — src/content/levels/levels.test.ts — pass; red on: a level naming "nowhere"; red on: a level naming "constructor"
- Placeholder levels use ancient-world then modern-world — pass; red on: 01-placeholder.json back to modern-world
- App draws level 2 on its own base map, on a new map element — src/App.test.tsx — pass; red on: key={level.id} removed from WorldMap
- npm run verify after the rebase: pass (73 tests)

## Story Evidence

- npm run dev (port 5186), playwright-core driving local Google Chrome headless, fresh localStorage:
  level 1 shows the parchment ancient map with region names (evidence/1-level1-ancient.png);
  after Alexandria → "3" → Close → Next level, the map's opacity is 0.38 at 150 ms (evidence/2-fading-in.png)
  and 1 at about 1 s, on modern-world with country borders (evidence/3-level2-modern.png).
- Saved progress on the Ancient level: "Ancient" on ancient-world with its six pins (evidence/4-level3-ancient-content.png).

## PR

PR: https://github.com/francisbrero/world-maths/pull/27
CI: none in this repo; npm run verify passed on e33ed06 (73 tests)

## Docs Impact

- docs/content.md: Base maps section rewritten (ids, look, data source and licence, where region names live)
- storyline.md: N/A, decision 4 already says each level names its base map and the map changes with the era
