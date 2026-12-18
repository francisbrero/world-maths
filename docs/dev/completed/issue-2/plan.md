# Plan — issue #2: World map with one clickable location

## Summary

Add a `WorldMap` engine component that draws the level's base map as SVG (d3-geo + topojson-client + world-atlas 110m) and one labelled pin button per geography, placed from `lat`/`lon`, with a done / not-done state and `onSelect(id)` on click. Mount it in `App` with the first level; clicks do nothing until the card issue.

## Scope check

- Engine names no era, place or question (AGENTS.md rule 2, REVIEW.md 1). The base-map id `modern-world` is an engine asset id, not a place: the registry lives in `src/engine/maps.ts`.
- Out of scope: zoom, pan, other base maps (#6), the card, progress.
- V0 only (AGENTS.md rule 5).

## Stories

- Story 1 (see where to go): the map fills the content column and scales with the window; the Alexandria pin sits at its lat/lon; a done pin looks different.
- Story 2 (pick a place): each pin is a `<button>` (tab + Enter) and calls `onSelect(id)`.

## Reuse scan

- `src/engine/types.ts` `Geography` (id, name, lat, lon) and `Level.map` → reuse as the component's input types.
- `src/content/levels/index.ts` `levels` → reuse in App (`levels[0]`).
- `src/App.tsx`, `src/App.css` → extend (mount the map).
- No existing map, projection or pin code (`git grep -n -i -E 'map|pin' -- src/engine` finds only the `map` field).

## Smallest change

Not built: zoom/pan, tooltips, animations, a loading state (data is bundled), a progress store (the `doneIds` prop is enough for "pins take a state"), validation that `level.map` is a known id (`getBaseMap` throws a clear error instead).

## Mirror sites

none — `git grep -n WorldMap -- . ':!docs/dev/active'`

## Stale words

none

## Size estimate

| Phase | Prod lines | Files |
|---|---|---|
| 1 | ~120 | 4 (src/engine/maps.ts, src/engine/WorldMap.tsx, src/engine/WorldMap.css, src/App.tsx) |

Total ~120 prod lines, 4 files (+ package.json deps, tests): **S**, same as P1.

## Phase 1

Files:
- `package.json`: add deps `d3-geo`, `topojson-client`, `world-atlas`; devDeps `@types/d3-geo`, `@types/topojson-client`, `@types/geojson` (via `npm install`).
- `src/engine/maps.ts`: `import countries from 'world-atlas/countries-110m.json'`; `feature()` from topojson-client to a GeoJSON FeatureCollection once; `getBaseMap(mapId: string): FeatureCollection`, registry `{ 'modern-world': ... }`, throws `Error('Unknown base map "<id>"')` otherwise. Also export `MAP_WIDTH = 960`, `MAP_HEIGHT = 500` and `projection = geoNaturalEarth1().fitSize([960, 500], { type: 'Sphere' })`.
- `src/engine/WorldMap.tsx`: props `{ mapId: string; geographies: Pick<Geography, 'id' | 'name' | 'lat' | 'lon'>[]; doneIds?: readonly string[]; onSelect: (geographyId: string) => void }`. Renders `<div className="world-map">` (position: relative, aspect-ratio 960/500, width 100%) holding an `<svg viewBox="0 0 960 500" aria-hidden>` with the sphere outline and one `<path>` per country (`geoPath(projection)`), then one `<button type="button" className="world-map__pin" data-state="done|not-done" style={{ left: x/960 %, top: y/500 % }} onClick={() => onSelect(id)}>` per geography with a dot and the name as text; done adds a check mark and `aria-label="<name> (done)"`. Memoize the country paths (`useMemo` on mapId).
- `src/engine/WorldMap.css`: container, country fill/stroke from the theme variables, pin dot (accent) and done pin (green + check), visible focus ring.
- `src/App.tsx`: render `<WorldMap mapId={level.map} geographies={level.geographies} onSelect={() => {}} />` for `levels[0]` under the heading.
- Tests: `src/engine/WorldMap.test.tsx` (see Gates & tests); extend `src/App.test.tsx` with the Alexandria pin.

Verification: `npm run check`, `npm test`, then `npm run verify`.

## Gates & tests

Tests per story:
- Story 1 "renders and scales": WorldMap.test "draws the base map" — one `path` per country rendered, svg has `viewBox="0 0 960 500"` and the container `width: 100%` is CSS (checked in the browser, Story evidence). Failure case: unknown map id → `getBaseMap` throws `Unknown base map` (test).
- Story 1 "pin in the right place": WorldMap.test "places pins from lat/lon" — synthetic geography at lat 0, lon 0 → left 50%, top 50%; geography at lat 30, lon 30 → `projection.invert` of its left/top round-trips to [30, 30] within 0.01 (catches swapped lat/lon). App.test: the Alexandria pin button is rendered from the placeholder level.
- Story 1 "done looks different": WorldMap.test "marks done pins" — doneIds=['a'] → pin a `data-state="done"`, accessible name "A (done)"; pin b `not-done`.
- Story 2 "click calls onSelect": WorldMap.test "calls onSelect with the id" — userEvent click → onSelect called once with 'a'.
- Story 2 "keyboard": same file — userEvent.tab() focuses the pin, Enter → onSelect('a'); role is button.

Test budget:
- Reused guards: `src/App.test.tsx::renders the game title`, `src/content/levels/levels.test.ts` (level loads).
- Removed tests: none.
- Net new tests: Story 1: 4 (base map, unknown id, position, done state); Story 2: 2. Story 1 above 3 because it carries three distinct criteria plus the unknown-id failure case.

Gates expected: `npm run check` (tsc -b + oxlint), `npm test`, `npm run verify` (+ vite build). No CI (required check: none).

Quality-ratchet risks: bundle grows ~105 KB raw for the atlas; no limit configured. None else.

Docs to update: N/A — storyline.md decision 4 already says "V0: a pin at a lat/long on a modern world map"; no decision changes.

## Story evidence

- Story 1 and 2: `npm run dev` (profile recipe), open http://localhost:5173 in a browser, screenshot the map with the Alexandria pin at two window widths, tab to the pin and press Enter. Phase 1, after tests pass. If no browser tool is available, verify with `npm run build` + the component tests and say what wasn't seen.

## Live-run prerequisites

- dev server — ok: recipe is local (`npm run dev`), no login.

## Measured queries

N/A: no database.

## Risk paths

Profile risk paths: none.

## Edge cases

- Unknown map id: `getBaseMap` throws a clear error (tested); validation stays as is.
- Empty geographies: renders the map with no pins (no special code).
- Pins near the map edge: labels may overflow the container; acceptable for V0 (one pin).
- Permission, pagination, versions, concurrency: N/A (static client).

## Decisions

product:
- Map width: fills the existing content column (max 960px, `.app`) and scales down with the window — decided by: default
- Done pin: green with a check mark, accessible name "<name> (done)" — decided by: default
- Mount in App with the first level, onSelect no-op — decided by: user

technical:
- Pins as HTML buttons over the SVG, positioned in % — second reviewer: none (user, no second opinions)
- world-atlas 110m bundled by static import behind getBaseMap(mapId) — second reviewer: none (user, no second opinions)
- geoNaturalEarth1 fitted to the sphere at 960x500; engine tests use synthetic geographies — second reviewer: none (user, no second opinions)
