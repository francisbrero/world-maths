## Summary

Closes #7. **Complete for this slice.** A timeline now sits between the header and the level title. It has one stop per level, in play order, showing the level's title and period. Completed levels and the level in progress can be clicked, and clicking one opens that level's map. Locked levels are disabled, dimmed and marked "Locked". The level on screen is highlighted and centred in the strip. When the stops don't fit, the strip scrolls sideways by touch, trackpad or mouse wheel. The level you pick is saved like any other level change, so it survives a reload.

**Review decisions**
- The new UI is in its own component, `src/engine/Timeline.tsx`. `App.tsx` changes in 7 lines: it renders the timeline, and `goNext` becomes `goTo(index)`, which Next level and the timeline both use. #6 and #10 are being built in parallel and touch `App.tsx` too, so whichever PR merges last may hit a small conflict.
- Follow-up, not a merge blocker: at phone width the three current levels already overflow, and nothing shows that more stops sit off to the right. An edge fade or arrow would help.

## Story

- **Story 1 (implicit, from the issue's Goal; the issue declares no stories):** the player sees the eras in order, goes back to a level they completed, and can't open a locked one.

## Decisions

Assumed defaults (change any):
- The timeline goes between the header and the level title, above the map.
- The "current level" is the level on screen. It gets the highlight and `aria-current`. After going back to a completed level, the level in progress stays selectable.
- A locked stop still shows its title and period, dimmed, with "Locked" under it.
- A level picked on the timeline is saved as the current level (the existing `progress.levelId`), so a reload keeps it.
- A vertical mouse wheel scrolls the strip sideways only while it can move. At either end, the page scrolls as usual.
- No smooth scrolling and no scroll snap: either one swallowed small wheel steps (review round 1).

## Evidence

- Selecting a completed level switches to it -> pass -> `Timeline.test.tsx › selecting a completed level calls onSelect with its index`, `App.test.tsx › the timeline goes back to a completed level and keeps locked levels locked` (both fail when the click no longer calls `onSelect`)
- A locked level can't be selected -> pass -> `Timeline.test.tsx › a locked level is disabled and cannot be selected` and the same App test (both fail with `disabled={false}`)
- Current level highlighted and scrolled into view, wheel scrolling at both ends -> pass -> `Timeline.test.tsx` (each test seen failing on a break of what it guards)
- Checked in the browser at laptop and phone widths -> pass -> `npm run dev` with playwright-core driving headless Chrome at 1280x800 and 390x844. Flow: start, Alexandria, "3", Close, Next level, then click the first level on the timeline.
- Overflow: four extra placeholder levels were added locally for this check and not committed. At phone width, level 6 opened scrolled into view (scrollLeft 636 of max 636). Five mouse wheel steps of -40 moved the strip by exactly 200px, and the page didn't scroll.
- Touch: not driven on a real device. It comes from `overflow-x: auto`.
- `npm run verify` -> pass (check, 72 tests, build), after rebasing on origin/main with the Ancient level.

Laptop, start (level 2 and Ancient locked):

![laptop start](https://github.com/francisbrero/world-maths/blob/e3a2bf0d51f245eb57427eb6a7747332f4b0be13/docs/dev/active/issue-7/evidence/laptop-1-start.png?raw=true)

Laptop, back on level 1 from level 2:

![laptop back to level 1](https://github.com/francisbrero/world-maths/blob/e3a2bf0d51f245eb57427eb6a7747332f4b0be13/docs/dev/active/issue-7/evidence/laptop-3-back-to-level-1.png?raw=true)

Phone, start and back on level 1:

<img src="https://github.com/francisbrero/world-maths/blob/e3a2bf0d51f245eb57427eb6a7747332f4b0be13/docs/dev/active/issue-7/evidence/phone-1-start.png?raw=true" width="260" alt="phone start"> <img src="https://github.com/francisbrero/world-maths/blob/e3a2bf0d51f245eb57427eb6a7747332f4b0be13/docs/dev/active/issue-7/evidence/phone-3-back-to-level-1.png?raw=true" width="260" alt="phone back to level 1">

Phone with six levels: the current level is scrolled into view, then the strip after mouse-wheel scrolling:

<img src="https://github.com/francisbrero/world-maths/blob/e3a2bf0d51f245eb57427eb6a7747332f4b0be13/docs/dev/active/issue-7/evidence/phone-4-many-levels-current-in-view.png?raw=true" width="260" alt="phone, current level in view"> <img src="https://github.com/francisbrero/world-maths/blob/e3a2bf0d51f245eb57427eb6a7747332f4b0be13/docs/dev/active/issue-7/evidence/phone-5-after-mouse-wheel.png?raw=true" width="260" alt="phone after mouse wheel">

Size: M, 216 production lines in 3 files (`Timeline.css` 119, `Timeline.tsx` 90, `App.tsx` 7), plus 125 test lines.

## Review record

- Plan review: skipped, since CLAUDE.md skips it for changes under about 200 lines (about 100 lines of TSX; the rest is CSS).
- Code review round 1 (external, Codex): no material findings, 5 [major]. The swallowed wheel steps, the unrealistic centring test, the untested right-hand end and the missing red-on records are all fixed. Accepted as-is: selection is tested at both the component and the App level, because the issue asks for component tests and the App test covers the wiring.
- Code review round 2 (in-model, fixes only): no material findings. One stale size line was fixed.
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

## Rollback

Revert the merge commit. Saved progress keeps its format, so nothing needs migrating.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
