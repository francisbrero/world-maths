## Summary

Closes #40. **Complete for this slice.** Pins whose dots would touch are now nudged apart, just far enough that their rings keep 4px of map between them. On a phone that fixes Göttingen and Halle (era 4), which overlapped by 10px. It also fixes three pairs that touched less visibly on a phone (Thebes and Alexandria, Baghdad and Maragheh, Vienna and Cambridge) and Göttingen and Halle on a laptop. Each name now sits clearly by its own dot, at 1280x800 and 390x844, on every level.

**What changes**

- `src/engine/spread.ts` (new): `spreadPins` pushes every pair of pins that is too close apart along the line between them, half each, until every pair clears; a pin far from the others doesn't move. The spacing is the dot, its 3.5px ring on both sides and a 4px gap. That leaves room for a hovered, focused or open pin, which grows by 1.15 with a 4.5px ring.
- `src/engine/WorldMap.tsx`: after measuring the map, nudges the pins in CSS pixels, places the names from the nudged spots and draws each pin there. Names and region names (#41's `layoutMap`) now count the ring as part of the dot. So a name sits 4px off its own ring instead of 0.5px, and never touches another pin's ring.
- `src/engine/labels.ts`: four more spots for a name, above and below its dot, flush with the dot's left or right edge. Era 4 on a phone needs them, or London's name runs off the map. A name must also sit 2px nearer its own dot than any other, so a near tie no longer passes.
- `src/content/levels/levels.test.ts`: the #39 content test now also checks dot spacing. On every level, at both screens, it checks that no two rings touch, even with one pin highlighted, that every nudged pin still covers its true place, and that every name is clearly nearer its own dot than any other. The test copies the CSS ring and hover sizes itself, and runs at today's real map widths (896px and 358px; #47 and #48 changed the page padding since #39 measured 888 and 324).
- `docs/content.md`: "Pins on the map" says what moves and what `npm test` checks.

No level file changes.

## Decisions I made (change any)

1. **Nudge, don't zoom or cluster.** A higher zoom cap can't help era 4, whose zoom is set by London to Kazan. A cluster dot adds UI and a tap. Nudging works on every era with no content change.
2. **No leader lines.** Every nudge is smaller than the pin's own ring (at most about 7px on a phone against a 10.5px ring), so the pin still covers its true place and a line would never show. The content test fails if a future level needs a bigger nudge. That is the point to add a leader line.
3. **"Touch" includes the ring,** and rings keep 4px apart. That way a hovered or open pin doesn't touch its neighbour either.
4. **Names keep clear of the ring, not just the dot.** Names now sit 3.5px further from their dot than before.
5. **The content test checks the two screens the issue names.** On a narrower phone (360px wide or less) era 4 is too crowded for the test's estimated name widths, so that size isn't checked. See follow-ups.

## Evidence

Headless Chrome (playwright-core with local Google Chrome) against `npm run dev`, every level, measured with `getBoundingClientRect`. After this change, at both sizes on every level, no two rings touch (closest gap 4px), no name overlaps another name, touches another pin's ring, sits nearer another dot than its own or leaves the map, and no visible region name lies under a pin or name.

| Era | Laptop 1280x800 | Phone 390x844 |
|---|---|---|
| 1 Ancient | <img src="https://github.com/francisbrero/world-maths/blob/1c0851f651811415ce7b1e5b0129ffacf6c86805/docs/dev/completed/issue-40/evidence/laptop-ancient.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/1c0851f651811415ce7b1e5b0129ffacf6c86805/docs/dev/completed/issue-40/evidence/phone-ancient.png?raw=true" width="220"> |
| 2 Medieval | <img src="https://github.com/francisbrero/world-maths/blob/1c0851f651811415ce7b1e5b0129ffacf6c86805/docs/dev/completed/issue-40/evidence/laptop-medieval.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/1c0851f651811415ce7b1e5b0129ffacf6c86805/docs/dev/completed/issue-40/evidence/phone-medieval.png?raw=true" width="220"> |
| 3 Renaissance and early modern | <img src="https://github.com/francisbrero/world-maths/blob/1c0851f651811415ce7b1e5b0129ffacf6c86805/docs/dev/completed/issue-40/evidence/laptop-early-modern.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/1c0851f651811415ce7b1e5b0129ffacf6c86805/docs/dev/completed/issue-40/evidence/phone-early-modern.png?raw=true" width="220"> |
| 4 18th and 19th centuries | <img src="https://github.com/francisbrero/world-maths/blob/1c0851f651811415ce7b1e5b0129ffacf6c86805/docs/dev/completed/issue-40/evidence/laptop-18th-19th-centuries.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/1c0851f651811415ce7b1e5b0129ffacf6c86805/docs/dev/completed/issue-40/evidence/phone-18th-19th-centuries.png?raw=true" width="220"> |
| 5 20th century | <img src="https://github.com/francisbrero/world-maths/blob/1c0851f651811415ce7b1e5b0129ffacf6c86805/docs/dev/completed/issue-40/evidence/laptop-20th-century.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/1c0851f651811415ce7b1e5b0129ffacf6c86805/docs/dev/completed/issue-40/evidence/phone-20th-century.png?raw=true" width="220"> |

**Before** (origin/main): rings overlapped by 0.2px on era 4 on a laptop, and on a phone by 2.9px (era 1), 4.6px (era 2), 10.3px (era 4, with the Göttingen and Halle names on each other's rings) and 2.1px (era 5).

| Era 4 phone, before | Era 4 phone, after | Era 1 phone, before |
|---|---|---|
| <img src="https://github.com/francisbrero/world-maths/blob/1c0851f651811415ce7b1e5b0129ffacf6c86805/docs/dev/completed/issue-40/evidence/before-phone-18th-19th-centuries.png?raw=true" width="260"> | <img src="https://github.com/francisbrero/world-maths/blob/1c0851f651811415ce7b1e5b0129ffacf6c86805/docs/dev/completed/issue-40/evidence/phone-18th-19th-centuries.png?raw=true" width="260"> | <img src="https://github.com/francisbrero/world-maths/blob/1c0851f651811415ce7b1e5b0129ffacf6c86805/docs/dev/completed/issue-40/evidence/before-phone-ancient.png?raw=true" width="260"> |

- **No two dots touch and every name sits clearly by its own dot, every level, both sizes** -> pass (measured, screenshots above).
- **The content test from #39 also checks dot spacing** -> pass. New checks in `levels.test.ts`: dot spacing, at rest and with one pin highlighted; nudged pins still over their true places; names clearly nearer their own dot.
- **`npm run verify` passes** -> pass, 250 tests, on top of origin/main 3b207f6 (#56).
- Each new check failed when I broke the code it guards. Spreading off: 11 fail. Gap back to 3px: the highlighted check fails on era 4 on a laptop. The new name spots removed: the flush-spot unit test fails. The 2px margin off: the content name check fails. WorldMap passing the bare dot size: the close-names test fails. Pins drawn at their true spot: the nudge test fails.
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: S/M, about 125 production lines in 4 files (`spread.ts` 55, `WorldMap.tsx` ~30, `labels.ts` ~15, `WorldMap.css` ~6), plus about 230 test lines.

## Review

Round 1 used `hg:code-reviewer` (Codex), MATERIAL_FINDINGS true. All fixed:
- a hovered pin's ring could touch its neighbour's by 0.18px on a laptop; the gap between rings is now 4px and the content test checks the highlighted case;
- Halle's name tied with Königsberg's dot by 0.006px on the estimated era 4 phone layout; names now need a 2px margin;
- the leader lines were always hidden under their own pin; removed (decision 2);
- the tests took the ring size from production constants; the content test now copies the CSS sizes itself.

Round 2 was my own review, after the fixes and the rebases on #46, #49 and #41, with nothing material.

## Known limits and follow-ups (not blocking)

- On phones narrower than 390px, era 4 is tight. The content test's estimated name widths find no clean layout for it at a 328px map (a 360px phone).
- The content test still estimates name widths at 0.6 em per character, so the real browser can differ a little from it.

## Rollback

Revert the merge commit. No content or saved progress is involved.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
