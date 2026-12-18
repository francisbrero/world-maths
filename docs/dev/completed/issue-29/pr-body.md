## Summary

Closes #29. **Complete for this slice.** Pins and their names no longer pile up. Each level's map now zooms in on that level's locations, and each pin's name goes on whichever side of its dot is free. On every era, no name covers another name or another pin's dot, at laptop and phone widths.

**What changes**

- `src/engine/frame.ts` (new): `frameProjection(places)` zooms and centres the world map on a level's locations. It keeps 15% of the map clear on each side, zooms in at most 8 times, and never shows past the world map's edges. The Ancient level frames the Mediterranean to China, and era 3 frames western Europe.
- `src/engine/labels.ts` (new): `placeLabels` gives each name one of 8 spots around its dot (right, left, above, below, or a diagonal). A spot is ruled out when it covers another name, another pin's dot or the map edge. It is avoided when it sits nearer another pin's dot than its own, or covers a region name. The search runs from 8 starting layouts and keeps the cheapest. Everything here is pure functions, tested on their own.
- `src/engine/WorldMap.tsx` / `.css`: draws the base map, region names and pins with the level's frame. After layout it measures the map width and the name sizes, places the names in CSS pixels, and places them again on resize. Each pin is still a `<button>`, now the size of its dot; the name sits inside the button, so clicking the name works too. A region name under a pin's dot, or under a name that has nowhere else to go, is hidden. Below 600px wide, dots and names are smaller.
- `docs/content.md`: a "Pins on the map" section.
- `src/content/levels/levels.test.ts`: a test that every level's names fit without overlap on a laptop and a phone. Name widths are estimated from their length, because jsdom has no layout.

No level file changes. There is no `view` field: the frame comes from the locations.

## Decisions I made (change any)

1. The frame is computed from each level's locations, so no level gets a `view` field. It works for all five eras with no content change.
2. Names move to a free side of their dot, on top of the frame. Zoom alone can't keep Göttingen and Halle (2 degrees apart) or Cambridge and Leiden apart on a phone.
3. A region name of the ancient map that a pin covers is hidden: the pin wins. On a laptop that is only Egypt, under the Thebes dot. On a phone it is Egypt, Mesopotamia, Persia, India and China; at that size their 3px text was unreadable anyway.
4. Below 600px wide, names are 0.75rem and dots 0.9rem.
5. The map zooms in at most 8 times (about 45 degrees of longitude) and keeps a 15% margin.

## Evidence

All five eras from origin/main, each on its own base map, in headless Chrome against `npm run dev`, at 1280x800 (888px map) and 390x844 (324px map). Overlaps were measured with `getBoundingClientRect`. On every level at both widths, no name overlaps another name, another pin's dot, a visible region name or the map edge.

| Era | Laptop | Phone |
|---|---|---|
| 1 Ancient (Babylon, Alexandria, Thebes) | [laptop](https://github.com/francisbrero/world-maths/blob/2cc5f454a055c8c4d1148b3d76704fac6988ba25/docs/dev/completed/issue-29/evidence/laptop-ancient.png) | [phone](https://github.com/francisbrero/world-maths/blob/2cc5f454a055c8c4d1148b3d76704fac6988ba25/docs/dev/completed/issue-29/evidence/phone-ancient.png) |
| 2 Medieval (Baghdad, Maragheh) | [laptop](https://github.com/francisbrero/world-maths/blob/2cc5f454a055c8c4d1148b3d76704fac6988ba25/docs/dev/completed/issue-29/evidence/laptop-medieval.png) | [phone](https://github.com/francisbrero/world-maths/blob/2cc5f454a055c8c4d1148b3d76704fac6988ba25/docs/dev/completed/issue-29/evidence/phone-medieval.png) |
| 3 Early modern (Cambridge, Leiden, Paris) | [laptop](https://github.com/francisbrero/world-maths/blob/2cc5f454a055c8c4d1148b3d76704fac6988ba25/docs/dev/completed/issue-29/evidence/laptop-early-modern.png) | [phone](https://github.com/francisbrero/world-maths/blob/2cc5f454a055c8c4d1148b3d76704fac6988ba25/docs/dev/completed/issue-29/evidence/phone-early-modern.png) |
| 4 18th and 19th c. (Göttingen, Halle) | [laptop](https://github.com/francisbrero/world-maths/blob/2cc5f454a055c8c4d1148b3d76704fac6988ba25/docs/dev/completed/issue-29/evidence/laptop-18th-19th-centuries.png) | [phone](https://github.com/francisbrero/world-maths/blob/2cc5f454a055c8c4d1148b3d76704fac6988ba25/docs/dev/completed/issue-29/evidence/phone-18th-19th-centuries.png) |
| 5 20th c. (Cambridge, Vienna, Moscow) | [laptop](https://github.com/francisbrero/world-maths/blob/2cc5f454a055c8c4d1148b3d76704fac6988ba25/docs/dev/completed/issue-29/evidence/laptop-20th-century.png) | [phone](https://github.com/francisbrero/world-maths/blob/2cc5f454a055c8c4d1148b3d76704fac6988ba25/docs/dev/completed/issue-29/evidence/phone-20th-century.png) |

- **No two names overlap on the Ancient level at 1280x800 and 390x844** -> pass (screenshots above, measured).
- **Pins stay keyboard-reachable buttons** -> pass. In Chrome, Tab reaches the Babylon pin and Enter opens its card at both widths, and clicking the "Thebes" name opens the Thebes card. The existing keyboard test in `WorldMap.test.tsx` is unchanged and passes.
- **View field validated and documented** -> N/A: no field added. The framing is documented in `docs/content.md`.
- **`npm run verify` passes** -> pass, 157 tests, after rebasing on origin/main with all five eras and the medieval-world and early-modern-world base maps from #38 (18e3c3c). `WorldMap.css` conflicted with #38; I kept both sides: #38's theme rules, then this PR's pin and label rules.
- Tests, each seen failing on a mutation: `frame.test.ts` fails with the zoom removed and with the edge clamp removed. `labels.test.ts` fails when only the right spot is offered, when the misleading or soft costs are off, and when `overlap` ignores x or y. `WorldMap.test.tsx` fails with the offsets not applied, the px scale dropped or region hiding removed. The level map test fails on the Ancient phone layout with the zoom removed.
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: M, 270 production lines in 4 files (`labels.ts` 131, `WorldMap.tsx` 75, `frame.ts` 33, `WorldMap.css` 31), plus 265 test lines.

## Review

One round with `hg:code-reviewer` (Codex), MATERIAL_FINDINGS false. All four findings were about tests, and all are fixed in the second commit:
- the collision checks reused `labels.ts`'s own `overlap`; they now use a separate rectangle test;
- the layout tests ran at a px scale of 1; they now run at a 324px map;
- the no-places frame test compared object identity;
- the CSS sizes copied into the content test; `WorldMap.css` and the test now point at each other.

## Known limits and follow-ups (not blocking)

- **Era 4 on a phone:** the Göttingen and Halle dots, 2 degrees apart, touch. Because the dots overlap, the Göttingen name (below right) sits nearer the Halle dot. The names themselves don't overlap. Possible fixes: smaller dots, a taller map on phones, or zoom and pan, which this issue rules out.
- When the map zooms in, the base map's region names zoom with it. Some then fall outside the frame (none of early-modern-world's show at era 3's zoom), and some at the edge are cut off (era 2: "MONGOL EMP…"). Region names that don't fit the frame could be dropped or kept inside it.
- The content test estimates name widths at 0.6 em per character. A level that passes it could still crowd in a real browser if its names are much wider than that estimate.

## Rollback

Revert the merge commit. No content or saved progress is involved.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
