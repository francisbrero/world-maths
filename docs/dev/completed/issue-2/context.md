# Issue #2 context

## Decisions

- Add stories now (user, 2026-12-18): Story 1 (see where to go) and Story 2 (pick a place) added to the issue body; "done state looks different" criterion added from the Goal; npm run verify moved out of the checklist as a plain line
- Mount the map in App with the first level, onSelect a no-op until the card issue (user, 2026-12-18)
- Requirements as written, size S (user, 2026-12-18)
- Merge the PR once open and verify passes; skip code-reviewer and post-PR reviewer when risk is low (user, 2026-12-18, carried from #1)
- No second opinions: technical choices settled without hg:decision-consult; consult stopped (user, 2026-12-18)
- Plan review loop skipped: change under ~200 lines (CLAUDE.md, "Keep plans short")
- Plan approval: skipped — the scope and approach (d3-geo, topojson-client, world-atlas 110m, pin buttons, onSelect) were confirmed at Gate 1, the user asked to move on; the plan adds only assumed defaults (map fills the content column; done pin green with a check and "(done)" label). Decision summary goes in the PR body
- No code reviewer: P4 code review and P5 post-PR review skipped; the round-1 reviewer was stopped before it returned (user, 2026-12-18)
- Gate 3 (open the PR): not asked separately — the user's Gate 1 rule is to merge once open, and they asked twice mid-run to drop the extra steps
- Branch: feat/issue-2-world-map, base main (issue-base.sh printed main)

## Gates

- PR: https://github.com/francisbrero/world-maths/pull/18

- Blockers: READY (after #1)
- Nothing-left check: NOTHING_MERGED
- Story pre-flight: gap (resolved) — no stories; stories added to the issue (user, 2026-12-18); re-check RESULT pass
- Tracker: no Jira line, skipped
- GATE_B_NOT_VERIFIED (no marker)
- Gate 1: requirements confirmed, size S (user, 2026-12-18)
- Build: done 2026-12-18T20:54:43.445Z 0158dd162379a595795511f13e3440ba1889b043
  pre-PR: gate-pass: passed in 3s, recorded for tree e30d553dfbf783cb285e62bbff92653b6439ef37 at 0158dd162379a595795511f13e3440ba1889b043: npm run verify
- Simplify: by hand on src/engine/maps.ts, WorldMap.tsx, WorldMap.css, WorldMap.test.tsx, src/App.tsx, App.css, App.test.tsx: nothing to change; stale words 0/0. The 12 mirror hits are the sites this change created (component, import in App, tests)
  mirror: 12 hits: git grep -n WorldMap -- . ':!docs/dev/active'
  PLAN_GREPS 1 greps; mirror 12 hits; stale 0 hits
  check: npm run check → exit 0, gate-pass: passed in 0s, recorded for tree c78ea93c488debaa900fbfde5c84a1dcdee89eed at 6e2bc466cf4457ec552dbc709ec017202b2461e4: npm run check
  test: npm test → exit 0, Tests  25 passed (25), gate-pass: passed in 1s, recorded for tree c78ea93c488debaa900fbfde5c84a1dcdee89eed at 6e2bc466cf4457ec552dbc709ec017202b2461e4: npm test

## Plan Review

- Skipped: plan under ~200 lines (CLAUDE.md). PLAN_GREPS 1 greps; mirror 0 hits; stale 0 hits

## Code Review

- Skipped — user (2026-12-18): "no code reviewer please". Round 1 was started on e6a60ac and stopped before any findings

## Post-PR Review

- Skipped — user (2026-12-18): no code reviewer

## Verification

HEAD e6a60ac201591466e1237388a1ff90ac4fbabd93 (run in session through the runner; no verify subagent, for speed)
- CHECK: pass — gate-pass: passed in 0s, recorded for tree e18bd305bdc9ec95d176244cf1b5eb83316631cd at e6a60ac201591466e1237388a1ff90ac4fbabd93: npm run check
- PRE_PR: pass — Tests 25 passed (25), ✓ built in 82ms — gate-pass: passed in 2s, recorded for tree e18bd305bdc9ec95d176244cf1b5eb83316631cd at e6a60ac201591466e1237388a1ff90ac4fbabd93: npm run verify

## In-flight Re-check

## CI Green Gate

- No CI: profile required check is `none`; the local pre-PR gate (npm run verify) is the gate (CLAUDE.md)

## Test Evidence

- Story 1 "renders": src/engine/WorldMap.test.tsx > "draws the base map" — viewBox 0 0 960 500, one path per country (>100) — pass
- Story 1 failure case: "rejects an unknown base map" — getBaseMap('nowhere') throws 'Unknown base map "nowhere"' — pass
- Story 1 "pin in the right place": "places pins from lat/lon" — (0,0) at 50%/50%; (lat 30, lon 60) round-trips through projection.invert within 0.01 — pass. red on: projection([lat, lon]) in WorldMap.tsx → fails "expected 29.99986577795574 to be close to 60". (First version used lat 30 / lon 30, which a swap can't fail; fixed in the commit "use asymmetric coordinates")
- Story 1 placeholder pin: src/App.test.tsx > "shows the first level geography as a pin" — Alexandria button rendered from levels[0] — pass
- Story 1 "done looks different": "marks done pins" — data-state done + name "A (done)" vs not-done — pass
- Story 2 click: "calls onSelect with the id on click" — onSelect called once with 'b' — pass
- Story 2 keyboard: "lets the keyboard reach and press a pin" — tab focuses pin A, Enter calls onSelect('a') — pass
- Durations: all new tests under 60 ms (verbose run); none over the 2 s budget
- Added afterEach(cleanup) to both component test files: vitest globals are off, so Testing Library doesn't auto-clean between tests

## Story Evidence

- Story 1 — npx vite --port 5199 (the recipe's dev server), headless Google Chrome screenshots at 1280x800 and 600x600 — caller: the page at http://localhost:5199/ — observed: world map fills the 960px content column at 1280 and shrinks to the window at 600; the Alexandria pin sits on Egypt's Mediterranean coast (DOM: left 57.9257%, top 30.6834%, 178 country paths). The first screenshot showed the map at ~436px: .app shrank to its content inside #root's flex column; fixed in src/App.css (width: 100%)
- Story 2 — the same page's DOM: the pin is a <button type="button" aria-label="Alexandria">. Keyboard Tab + Enter and the click were exercised in the component tests (jsdom + user-event), not by hand in a browser: headless Chrome here takes screenshots only

## Docs Impact

- storyline.md — N/A: decision 4 already says V0 is a pin at a lat/long on a modern world map; no decision changes
- AGENTS.md, README.md — N/A: commands and layout unchanged

## Size

- Estimate: S (≤150 prod lines, ≤5 files)
- Measured (pr-size.sh main, source: numstat): 144 prod lines in 5 files (src/App.css 2, src/App.tsx 5, src/engine/WorldMap.css 60, WorldMap.tsx 52, maps.ts 25) + package.json 8 (deps): S

## Worktrees

- /Users/francis/world-maths/.claude/worktrees/issue-2-world-map · feat/issue-2-world-map · PR #18 (own, created)

## Implementation Summary

### What changed and why

- package.json / package-lock.json: d3-geo, topojson-client, world-atlas; @types/d3-geo, @types/topojson-client, @types/geojson
- src/engine/maps.ts: base-map registry (getBaseMap, only 'modern-world' from world-atlas countries-110m), MAP_WIDTH/HEIGHT 960x500, shared geoNaturalEarth1 projection fitted to the sphere
- src/engine/WorldMap.tsx: SVG sphere + country paths; one HTML <button> pin per geography positioned in % from projection([lon, lat]); data-state done/not-done, "(done)" label and check mark; onSelect(id)
- src/engine/WorldMap.css: responsive container (aspect-ratio 960/500, width 100%), theme colours, pin dot, green done pin, focus ring
- src/App.tsx: mounts WorldMap for levels[0], onSelect no-op until the card issue
- src/App.css: .app width 100% so the map fills the column (it shrank to content in #root's flex column)
- src/engine/WorldMap.test.tsx (6 tests), src/App.test.tsx (+1 test, cleanup)

### Review findings accepted as-is

### Unresolved / deferred findings
