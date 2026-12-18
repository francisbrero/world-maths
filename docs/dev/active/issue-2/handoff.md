# Handoff → REVIEW   (from P3, 2026-12-18T20:54:43.508Z, HEAD <see Head>)
## Target
Worktree: /Users/francis/world-maths/.claude/worktrees/issue-2-world-map
Head: (the commit holding this handoff; build head 0158dd162379a595795511f13e3440ba1889b043)
Base: main
Pending tasks: none
## Read first
Intent: V0 world map. New engine component WorldMap (SVG countries from world-atlas 110m via topojson-client, d3-geo geoNaturalEarth1 fitted to 960x500) with one HTML <button> pin per geography positioned in % over the SVG, done/not-done state, onSelect(id). Mounted in App with levels[0]; onSelect is a no-op until the card issue.
Files: /Users/francis/world-maths/.claude/worktrees/issue-2-world-map/src/engine/maps.ts, /Users/francis/world-maths/.claude/worktrees/issue-2-world-map/src/engine/WorldMap.tsx, /Users/francis/world-maths/.claude/worktrees/issue-2-world-map/src/engine/WorldMap.css, /Users/francis/world-maths/.claude/worktrees/issue-2-world-map/src/App.tsx, /Users/francis/world-maths/.claude/worktrees/issue-2-world-map/src/App.css, tests /Users/francis/world-maths/.claude/worktrees/issue-2-world-map/src/engine/WorldMap.test.tsx, /Users/francis/world-maths/.claude/worktrees/issue-2-world-map/src/App.test.tsx
## Settled
Stories added at Gate 1; mount in App; size S; no second opinions (user); plan approval skipped (scope confirmed at Gate 1, user asked to move on); pins as HTML buttons; atlas bundled statically; merge once open; one review round (user rule for low-risk changes)
## Done and verified
check: gate-pass: passed in 0s, recorded for tree c78ea93c488debaa900fbfde5c84a1dcdee89eed at 6e2bc466cf4457ec552dbc709ec017202b2461e4: npm run check
test: Tests 25 passed (25), gate-pass: passed in 1s, recorded for tree c78ea93c488debaa900fbfde5c84a1dcdee89eed at 6e2bc466cf4457ec552dbc709ec017202b2461e4: npm test
pre-PR: gate-pass: passed in 3s, recorded for tree e30d553dfbf783cb285e62bbff92653b6439ef37 at 0158dd162379a595795511f13e3440ba1889b043: npm run verify
Headless Chrome screenshots at 1280 and 600 wide: map fills the column and scales; Alexandria pin on Egypt's coast
## Open
Look hardest at: engine/content separation (maps.ts holds the 'modern-world' base-map id), pin alignment with the SVG (same 960x500 box), the lat/lon order in projection([lon, lat]), the a11y of the pins (aria-label overrides the visible label text)
## Do not
Flag the bundle size (~353 KB JS, 119 KB gzip, mostly the atlas): accepted for V0 speed. Flag zoom/pan, other base maps, or the card: out of scope. Flag the no-op onSelect in App: decided at Gate 1
## Size
S: 144 prod lines in 5 files + package.json 8
## Evidence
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

