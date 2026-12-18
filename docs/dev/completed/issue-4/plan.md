# Plan — issue #4: wire the V0 loop

## Summary
App shows the level title and the WorldMap; clicking a pin opens its LocationCard in an overlay; the right answer stamps the card "Accomplished" (CSS animation) and the pin turns done; when every geography of the level is done a congratulations banner shows. Done ids live in App state (no persistence, #5).

## Scope check
Engine never names content: App reads level title/geographies from `levels[0]`; LocationCard stays generic. CSS animations only, no library.

## Stories
- Story 1: Play the V0 loop — map → pin → wrong pick → right pick → stamped card, done pin, banner.

## Reuse scan
- WorldMap `doneIds` + done pin state → reuse as is.
- LocationCard status machine → extend with an `accomplished` prop (initial status) and a stamp element.
- checkAnswer → reuse.

## Smallest change
No persistence, no level switching, no focus trap or Escape key, no animation library.

## Mirror sites
- src/App.tsx — `git grep -n -w LocationCard -- . ':!docs/dev/active'` → Phase 1 (only caller besides tests)

## Stale words
- card issue lands — `git grep -n "card issue lands" -- . ':!docs/dev/active'`

## Size estimate
Phase 1: ~110 prod lines, 4 files (App.tsx, App.css, LocationCard.tsx, LocationCard.css). Bucket S.

## Phase 1
Files: src/engine/LocationCard.tsx, src/engine/LocationCard.css, src/App.tsx, src/App.css, src/App.test.tsx, src/engine/LocationCard.test.tsx.
Steps:
1. LocationCard: optional `accomplished?: boolean` prop; initial status `'right'` when true. When status is right, add `data-state="accomplished"` on the section and render a stamp (`<p className="location-card__stamp">Accomplished</p>`, with a check) that animates in (scale + rotate keyframes, respects prefers-reduced-motion). Give the card a background so it reads as an overlay.
2. App: state `openId` and `doneIds`; header shows "World Maths", then the level title (h2) and period; WorldMap gets `doneIds` and `onSelect={setOpenId}`; the open geography's LocationCard renders in an overlay keyed by id with `accomplished={doneIds.includes(id)}`, onComplete adds the id once, onClose clears openId. When every geography is done, a banner (`role="alert"`, "Level complete! You finished <level title>.") shows above the map with a slide-in animation.
3. Remove the stale "card issue lands" comment.
Tests: App integration test drives the loop; LocationCard test for `accomplished`.
Verify: npm run verify.

## Gates & tests
- Tests per story: Story 1 → App.test.tsx "plays the V0 loop" (click pin, pick "1" → "Not quite", pick "3" → Accomplished stamp, pin "Alexandria (done)", banner); App.test.tsx "a reopened done card stays accomplished"; LocationCard.test.tsx "starts accomplished". Runner: vitest (jsdom).
- Test budget: Reused guards: LocationCard.test.tsx (wrong/right/close), WorldMap.test.tsx (done state). Removed tests: none. Net new tests: 3 for Story 1.
- Gates expected: npm run check, npm test, vite build (npm run verify). No CI.
- Quality-ratchet risks: none.
- Docs to update: N/A — storyline.md V0 description already matches; no decision changes.

## Story evidence
Story 1: npm run dev, play the loop in a browser, screenshot of the accomplished card + banner attached to the PR (Phase 1).

## Live-run prerequisites
- dev server — ok: npm run dev (local, no credentials)

## Measured queries
N/A: no backend.

## Risk paths
none (profile has none).

## Edge cases
- Empty level (no geographies): banner would show at once — N/A, validate.ts requires content; acceptable for V0.
- Geography without questions: LocationCard already renders no question; it can't be completed. N/A for V0 content.
- Repeat right answer: buttons disabled, onComplete adds the id once.

## Decisions
product:
- Banner on level complete — decided by: user
- Reopened done card stays accomplished — decided by: user
- Card opens as a centered overlay over the map — decided by: default
- Banner text "Level complete! You finished <level title>." — decided by: default
technical:
- Accomplished state passed as a prop, done ids in App useState — second reviewer: skipped (user: skip reviewers unless critical)
