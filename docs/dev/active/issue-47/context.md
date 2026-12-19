# Issue #47 context

## Decisions

- Branch feat/issue-47-header-timeline from origin/main, rebased on #50 (#45 design system) and #51. decided by: default
- New components live in `src/engine/Header.tsx` (`Header` and `LevelHeading`), with `placesText` in `src/engine/places.ts`. App.tsx swaps its header markup for them; App.css loses the header, reset and period rules. decided by: default
- Header progress reads "N of M places" for the level on screen (singular "place" for a one-place level). It counts only the level's own places, so stale ids in a save don't inflate it. decided by: default
- The menu is a small disclosure panel under the IconButton (not an ARIA menu): one item, Reset progress. Choosing it swaps the panel for an inline confirmation (role alertdialog) "Reset all progress?" with Cancel (focused first) and Reset (danger red). Escape, a click outside, or tabbing out closes it without resetting. decided by: default
- The shared Button has no ref, so the header focuses its buttons through a query inside the menu wrapper instead of changing #45's components. decided by: default
- Level progress bar: 8rem wide, 4px, accent fill on a line track, role progressbar with "N of M places" as its value text. Level heading stays centred under the timeline. decided by: default
- Timeline: 1px line track; open level a 10px accent ring; current level a filled 14px accent dot with an accent-soft halo and its title in ink; done a 16px success dot with a white check; locked a 16px outlined dot with a lock icon, titles in ink-muted (no opacity, so contrast holds). Stops are 168px wide; periods stay on one line. decided by: default
- Edge cues (#44): each end with stops out of view gets a paper fade and a round 32px arrow (IconButton, secondary). They show on any screen where the strip overflows, which today is phones only. An arrow scrolls by one stop width, smoothly unless reduced motion is on. Arrows are out of the tab order (tabIndex -1): keyboard users reach every stop by tabbing, and focus scrolls it into view. The scrollbar is hidden since the cues show the overflow. decided by: default
- Page padding uses spacing tokens and shrinks under 600px. decided by: default

## Gates

- Plan review: skipped (CLAUDE.md, under ~200 lines of logic; most of the diff is CSS)
- Gate 1 / Gate 3: not asked (background run; decisions listed for the PR)
- Story pre-flight: pass, no stories (acceptance criteria only)
- Tracker: GitHub only
- CI: none; `npm run verify` is the gate

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
Reviewed head: 49d1310 (before the #45 rebase)
MATERIAL_FINDINGS: true
- [high] tokens undefined until #45 lands → rebased on #50; screenshots retaken on the real tokens and fonts
- [high] menu should be the shared IconButton → done after the rebase; the confirmation buttons, menu item and timeline arrows use Button / IconButton too
- [high] screenshots and verify evidence for the PR → in the PR body and evidence/
- [major] placesText singular case only covered by the unit test; App test mirrored the ternary → App test now calls placesText; unit test kept
- [major] no record of negative checks → see Test Evidence
- [minor] tabbing out of the open menu left it open → closes on focus outside, with a test

Round 2: not run. The fixes swap in the shared components (no logic change), add one close path with a test, and use the existing helper in a test.

## Test Evidence

Each new or changed test was seen failing on a deliberate break (reverted after):
- edge cue `before` inverted → 5 Timeline tests failed
- edge cue `after` ignores the end → 4 failed
- arrow scrolls a whole view instead of one stop → 1 failed
- cues not refreshed after centring → 1 failed
- Reset progress resets without confirmation → 4 Header/App tests failed
- Cancel not focused on confirmation → 2 failed
- no close on focus outside → 1 failed
- placesText always plural → 1 failed
- App passes 0 places done → 1 failed
- npm run verify: check, 176 tests, build pass

## Story Evidence

npm run dev with playwright-core driving local Chrome headless, fresh localStorage, at 1280x800 and 390x844 (evidence/):
- Laptop: start, in progress (Ancient done, Medieval 2 of 5), menu open, confirmation. No edge cues (strip fits).
- Phone: start (right cue only, scrollLeft 0 of 483), in progress (both cues, current level centred), after tapping Later levels to the end (left cue only, 483 of 483), confirmation.

## Docs Impact

- storyline.md: N/A (#45 recorded the visual style decision)
- docs/content.md: N/A

## Size

M: Header.tsx ~150, Header.css ~170, Timeline.tsx +~95, Timeline.css ~+90, places.ts 4, App.tsx ~6, App.css ~-15
