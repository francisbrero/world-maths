## Summary

Closes #96. **Complete.** Every level now shows at least two region names on a phone, down to a 360px screen, and Era 3 on a laptop shows England, with Scotland on land. Pin names fit cleanly at 360px too, and the content test now checks that width.

**What changes**

- `src/engine/labels.ts`, `src/engine/maps.ts`, `src/engine/WorldMap.tsx`: a region name can list `alternatives` in its map file. Once the pin names are placed, each region name takes the first of its places that is whole and clear of the pins, and is hidden only when none is.
- `src/engine/labels.ts` (pin names): above or below its dot, a name can now slide along in 8 steps. The cost of a name sitting nearer another dot grows with how much nearer it is. After the one-name-at-a-time search, a full search (capped at 200,000 steps) finds layouts where two names have to move together. Era 4 on a phone needs this: London's name has to move left before Göttingen's can go above its dot.
- `src/engine/WorldMap.tsx`: the map lays out again when the web font finishes loading. Before, names could be measured in the fallback font, so the layout varied from one load to the next.
- `src/content/maps/`: alternatives for Scythia, Persia and China (ancient) and France (early modern). Scotland, England and the Dutch Republic moved, and Spain added (early modern).
- `src/content/levels/levels.test.ts`: a 360x780 screen (a 328px map), at least two region names on every screen, every alternative on land, and Scotland, England and the Dutch Republic must show on Era 3 on a laptop. The pin and region checks now run on `layoutMap`'s layout, the one the map draws. Pin name widths come from a table of Inter's letter widths (`textWidth.ts`, measured in Chrome, plus 3%) instead of 0.6em a letter. The old estimate was off by up to 20% and found no clean layout at 328px where the browser had one.
- `docs/content.md`: alternatives, the three screens, the width table.

Region names shown (laptop / 390 / 360):

| Level | Before | After |
|---|---|---|
| 1 Ancient | 8 / 1 / 0 | 8 / 3 / 2 |
| 2 Medieval | 9 / 3 / 1 | 9 / 3 / 2 |
| 3 Renaissance and early modern | 4 / 0 / 0 | 6 / 2 / 2 |
| 4 18th and 19th centuries | 7 / 5 / 5 | 7 / 5 / 5 |
| 5 20th century | 9 / 3 / 4 | 9 / 3 / 3 |

## Decisions I made (change any)

1. **Room comes from other places in the map files, not a smaller size.** Region names stay 10 CSS px on every screen. Scythia moves a degree north (49°N, 42°E), Persia to eastern Iran (29.2°N, 60.5°E), China to Sichuan (31°N, 102.5°E), France to the Auvergne (45.8°N, 2.4°E), each only when its first place has no room.
2. **Spain is added to the early modern map** (40.4°N, 3.7°W). On Era 3's phone map only France and a name in Iberia find room clear of the six pins. Castile and Aragon were united from 1479, inside Era 3 (c. 1450 to 1700).
3. **England sits at 53.0°N, 2.6°W** (Cheshire and Shropshire), the only spot on land clear of the Cambridge pin and its name. The name reaches into north Wales, which the Laws in Wales Acts of 1535 and 1542 made part of the Kingdom of England.
4. **Scotland sits at 57.0°N, 4.0°W** (the Highlands), wholly on land.
5. **The Dutch Republic still touches the coast.** At 53.1°N, 7.1°E (east Groningen) it is about 80% on land, up from about 65%. At the laptop zoom the name is 97px wide, wider than the Republic's land between the coast and the Leiden pin. No spot inside the Republic keeps the whole name on land. The alternatives are to centre it in Westphalia, outside the Republic, or to use a shorter name such as "Holland". Say if you want either.
6. **Pin names are measured, not guessed, in the test.** That change is what makes 360px pass: with 0.6em a letter, "Alexandria" (about 14% narrower in Inter) had no room on Era 1.

## Evidence

Headless Chrome (playwright-core with local Google Chrome) against `npm run dev`, at 2x with reduced motion, on each level with the levels before it done. For every level at all three sizes, the script reads each region name, dot and pin name's `getBoundingClientRect`. Nothing is cut by the map edge or overlaps, and every pin name sits nearer its own dot than any other. Three runs gave the same names each time, except China on Era 5 at 360px, which shows in some runs; Brazil, Australia and Canada always show.

| Level | Laptop 1280x800 | Phone 390x844 | Phone 360x780 |
|---|---|---|---|
| 1 Ancient | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/laptop-ancient.png?raw=true" width="380"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/phone-ancient.png?raw=true" width="200"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/small-ancient.png?raw=true" width="185"> |
| 2 Medieval | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/laptop-medieval.png?raw=true" width="380"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/phone-medieval.png?raw=true" width="200"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/small-medieval.png?raw=true" width="185"> |
| 3 Renaissance and early modern | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/laptop-early-modern.png?raw=true" width="380"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/phone-early-modern.png?raw=true" width="200"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/small-early-modern.png?raw=true" width="185"> |
| 4 18th and 19th centuries | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/laptop-18th-19th-centuries.png?raw=true" width="380"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/phone-18th-19th-centuries.png?raw=true" width="200"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/small-18th-19th-centuries.png?raw=true" width="185"> |
| 5 20th century | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/laptop-20th-century.png?raw=true" width="380"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/phone-20th-century.png?raw=true" width="200"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/small-20th-century.png?raw=true" width="185"> |

**Before** (main): Era 3 on a laptop (England hidden, Scotland and the Dutch Republic over the coast), Era 3 at 390 and 360, Era 1 at 390 and 360.

| Era 3 laptop | Era 3 390 | Era 3 360 | Era 1 390 | Era 1 360 |
|---|---|---|---|---|
| <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/before-laptop-early-modern.png?raw=true" width="300"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/before-phone-early-modern.png?raw=true" width="160"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/before-small-early-modern.png?raw=true" width="150"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/before-phone-ancient.png?raw=true" width="160"> | <img src="https://github.com/francisbrero/world-maths/blob/dcc1beb549baaea008efebe1b61f1ddfa0ce39cf/docs/dev/completed/issue-96/evidence/before-small-ancient.png?raw=true" width="150"> |

- **Every level at 360x780, 390x844 and 1280x800: no overlapping labels, no cut names, at least 2 region names on phones; screenshots** -> pass (browser check and screenshots above; `levels.test.ts` on all three screens).
- **Tests cover 360px** -> pass. `levels.test.ts` has a small-phone screen (328px map) for dots, pin names and region names.
- **`npm run verify` passes** -> pass, 1004 tests, on origin/main at 8959ef2 (#104).
- Each new check failed when I broke the code it guards: no slide steps (6 tests fail), no full search (1), WorldMap not passing alternatives (1), no font listener (1), England back at its old place (1).
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: M. About 180 production lines in 5 files (`labels.ts` +127/-45), 40 lines of map data, 27 of docs and about 200 of tests.

## Review

Round 1 used `hg:code-reviewer` (Codex), with MATERIAL_FINDINGS true.
- The pin-name tests ran `placeLabels` without the region names, unlike the map. Fixed: one `layout()` helper runs `layoutMap` for every check, and new checks cover pin names inside the map and off region names, and region names off dots and each other.
- Era 3 had no must-show names. Fixed: Scotland, England and the Dutch Republic must show on a laptop, and the test fails with England at its old place.
- The Dutch Republic still crosses the coast. Kept, as decision 5.

## Known limits and follow-ups (not blocking)

- Papal States on Era 3 on a laptop starts over the Tyrrhenian Sea (about 73% on land), as on main.
- On Era 4 at 360px, the London and Göttingen names sit side by side above their dots, 2px apart, as on main.
- The test estimates region name widths at 0.8em a letter (Georgia is a system font, so a table would not hold across platforms). The browser draws them at 0.64 to 0.79em.

## Rollback

Revert the merge commit. No saved progress is involved.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
