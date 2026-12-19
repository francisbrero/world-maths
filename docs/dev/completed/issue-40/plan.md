# Plan for #40: keep close pins apart on phones

Size: S/M (about 120 production lines in 4 files). Plan review skipped: background session, short plan (CLAUDE.md).

- `src/engine/spread.ts` (new): `spreadPins(points, spacing, width, height)` pushes every pair nearer than `spacing`
  apart along the line between them, half each, until all pairs clear; points stay inside the map. `pinSize(dot)` is the
  dot plus its 3.5px ring (copied from WorldMap.css), `pinSpacing(dot)` adds a 4px gap between rings.
- `src/engine/WorldMap.tsx`: after measuring, spread the pins in CSS pixels, place the labels from the spread spots and
  draw each pin at its spot. Labels and region names (#41's `layoutMap`) use the ring-inclusive pin size.
- `src/engine/labels.ts`: four more candidate spots, above and below flush with the dot's left or right edge, and a
  label must be 2px nearer its own dot than any other, so crowded phone maps (era 4) still read right.
- `src/engine/WorldMap.css`: default label offset in step with the ring; keep-in-step note on the ring.
- `src/content/levels/levels.test.ts`: real map widths (896 and 358 px); new checks that no two dots touch (also with
  one highlighted), that each nudged pin still covers its true spot, and that every label is clearly nearer its own dot
  than any other; label overlap counts the ring.
- Tests: spread unit tests, WorldMap nudge test, labels flush-spot test.

## Decisions

- Nudge close pins apart, over a higher zoom cap (era 4's zoom is set by London to Kazan, so a higher cap can't help)
  or a cluster dot (more UI and a tap step). decided by: default (issue: simplest that works for every era)
- No leader lines: every nudge stays under the pin's own ring (largest 7px on a phone against a 10.5px ring), so a
  line would never show; the content test fails if a nudge ever leaves the true spot uncovered. decided by: code review round 1
- "Touch" counts the 3.5px accent ring; rings keep 4px of map between them, enough that a hovered, focused or open pin
  (scaled 1.15, 4.5px ring) doesn't touch its neighbour either. decided by: code review round 1
- Labels keep clear of the ring, not just the dot, so they sit 4px off their own ring (was 0.5px). decided by: default
- Content test uses today's real map widths (896 px laptop, 358 px phone at 390x844), not 888/324 from before #47/#48. decided by: default
