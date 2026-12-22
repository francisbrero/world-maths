# #95 Safari focus after closing a card, and Button danger variant and ref

Labels: engine.

## Context

Follow-ups from #46 and #47.

## Goal

- **Safari:** closing a card opened with a mouse click doesn't return focus to the pin, because Safari doesn't focus a button on click. Have the map report which pin was activated, and return focus to it explicitly on close in every browser.
- **Button:** add a `danger` variant and `ref` forwarding to `src/engine/ui/Button` (and IconButton if useful), then remove the header's workarounds (its own danger colour in Header.css and finding buttons by searching the DOM).

## Acceptance criteria

- [ ] Test: after a pointer click opens a card and Escape/Close closes it, focus is on that pin.
- [ ] Button tests for the danger variant and ref; Header uses them.
- [ ] `npm run verify` passes.

## Dependencies

Blocked by: none
