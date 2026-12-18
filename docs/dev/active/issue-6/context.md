# Issue #6 context

## Gates

Blockers: READY (#5 closed, PR #20 merged)
Base: main
Tracker: no Jira line, skipped
Plan review: skipped (CLAUDE.md, under about 200 lines)

## Decisions

See plan.md → Decisions (all assumed defaults; the session could not ask the user).

## Test Evidence

- WorldMap draws modern-world (countries, no graticule, no region names) and ancient-world (land
  shapes fewer than countries, graticule, region names equal to the map data) — src/engine/WorldMap.test.tsx — pass;
  red on: region names not rendered
- Region names and pins placed from lat/lon on both maps (projection round trip) — pass
- Every level names a known base map; placeholder levels use ancient-world then modern-world —
  src/content/levels/levels.test.ts — pass; red on: 01-placeholder.json back to modern-world
- App draws level 2 on its own base map after Next level — src/App.test.tsx — pass; red on: same mutant
- npm run verify: pass (65 tests)

## Story Evidence

- npm run dev (port 5186), playwright-core driving local Google Chrome headless, fresh localStorage:
  level 1 shows the parchment ancient map with region names (evidence/1-level1-ancient.png);
  after Alexandria → "3" → Close → Next level, the map's opacity is 0.38 at 150 ms (evidence/2-fading-in.png)
  and 1 at about 1 s, on modern-world with country borders (evidence/3-level2-modern.png).

## Docs Impact

- docs/content.md: Base maps section rewritten (ids, look, data source and licence, where region names live)
- storyline.md: N/A, decision 4 already says each level names its base map and the map changes with the era
