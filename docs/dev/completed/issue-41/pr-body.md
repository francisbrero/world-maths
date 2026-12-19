## Summary

Closes #41. **Complete for this slice.** Region names no longer get cut off by the edge of a level's map, and every level now shows names near its places. A name that the edge would cut is moved inside the frame. A name whose place is off the map, or that would overlap a name listed before it, is hidden. A name that a pin's dot or name would cover or crowd is hidden too, as before but with a little room around it. Eras 3, 4 and 5 showed no names before; they now show 5, 7 and 9 on a laptop.

**What changes**

- `src/engine/labels.ts`: `fitRegions` moves each region name the least it takes to sit 6 CSS px inside the map, or hides it (place off the map, too big, or overlapping an earlier name). `layoutMap` lays out pin names and region names together: region names stay soft boxes for the pin names to avoid, and a region name within 6 map units of a dot or a pin name is hidden.
- `src/engine/WorldMap.tsx`: measures each region name relative to its place, calls `layoutMap` and draws the moved names. It still re-runs on resize, so names are laid out again when the side card (#54) narrows the map.
- `src/engine/maps.ts` and `src/content/maps/modern-world.json` (new): the modern map gets names of today's countries.
- `src/content/maps/early-modern-world.json`: Scotland, England, Dutch Republic, France and the Papal States.
- `src/content/maps/ancient-world.json`: Mesopotamia and Persia move about a degree off the Babylon pin.
- `docs/content.md`: how region names follow the frame, that the first-listed name wins, and the new test.

## Decisions I made (change any)

1. **Move inside, or hide.** The issue allows either. A name moves inside when its place is on the map, so it still sits on its region (it moves at most half its width plus 6px). When its place is off the map, it is hidden.
2. **Today's country names on the modern map.** Eras 4 and 5 use `modern-world`, which had no names, so they couldn't meet "two names on every level". Storyline decision 4 says the modern era shows modern countries. The list: United States, Russia, China, India, Brazil, Australia, Canada, France, Germany, Poland, Spain, Italy, Sweden, Ukraine. Russia sits at the Urals so it shows on both eras' maps.
3. **Era 3's European names come in here, not in #42.** The early modern map had nothing near era 3's six places. I added the five names #42 lists, checked against MacTutor: Scotland (Napier), England (Newton), France (Fermat), the Papal States (Ferro, Bombelli). The Dutch Republic name rests on Wikipedia, since MacTutor's Descartes page says "Holland". #42 keeps Gurjara and moving Kerala, Al-Andalus and Byzantium onto land.
4. **The first name in the map file wins an overlap.** Map files list the names that matter most first. This keeps the 20th-century world map from stacking France, Germany and Poland on top of each other.
5. **Room around pins scales with the map.** Region names are drawn in map units, about 4px tall on a phone, so the 6-unit room is about 5.5px on a laptop and 2px on a phone. A fixed pixel gap would hide almost every name on a phone.
6. **Mesopotamia and Persia nudged.** With the new room rule they touched the Babylon pin and would have been hidden on the Ancient level.

## Evidence

Headless Chrome (playwright-core with local Google Chrome) against `npm run dev`, at 1280x800 and 390x844, each level opened with the levels before it done. For every level and both sizes, the script compares each shown region name's `getBoundingClientRect` to the map's. No name is cut, and none sits under a dot or a pin name.

| Era | Laptop 1280x800 | Phone 390x844 |
|---|---|---|
| 1 Ancient | <img src="https://github.com/francisbrero/world-maths/blob/0af2a3a128f01f53bfd6dcb3bb17bc7e13b89fa5/docs/dev/completed/issue-41/evidence/laptop-ancient.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/0af2a3a128f01f53bfd6dcb3bb17bc7e13b89fa5/docs/dev/completed/issue-41/evidence/phone-ancient.png?raw=true" width="180"> |
| 2 Medieval | <img src="https://github.com/francisbrero/world-maths/blob/0af2a3a128f01f53bfd6dcb3bb17bc7e13b89fa5/docs/dev/completed/issue-41/evidence/laptop-medieval.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/0af2a3a128f01f53bfd6dcb3bb17bc7e13b89fa5/docs/dev/completed/issue-41/evidence/phone-medieval.png?raw=true" width="180"> |
| 3 Renaissance and early modern | <img src="https://github.com/francisbrero/world-maths/blob/0af2a3a128f01f53bfd6dcb3bb17bc7e13b89fa5/docs/dev/completed/issue-41/evidence/laptop-early-modern.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/0af2a3a128f01f53bfd6dcb3bb17bc7e13b89fa5/docs/dev/completed/issue-41/evidence/phone-early-modern.png?raw=true" width="180"> |
| 4 18th and 19th centuries | <img src="https://github.com/francisbrero/world-maths/blob/0af2a3a128f01f53bfd6dcb3bb17bc7e13b89fa5/docs/dev/completed/issue-41/evidence/laptop-18th-19th-centuries.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/0af2a3a128f01f53bfd6dcb3bb17bc7e13b89fa5/docs/dev/completed/issue-41/evidence/phone-18th-19th-centuries.png?raw=true" width="180"> |
| 5 20th century | <img src="https://github.com/francisbrero/world-maths/blob/0af2a3a128f01f53bfd6dcb3bb17bc7e13b89fa5/docs/dev/completed/issue-41/evidence/laptop-20th-century.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/0af2a3a128f01f53bfd6dcb3bb17bc7e13b89fa5/docs/dev/completed/issue-41/evidence/phone-20th-century.png?raw=true" width="180"> |

**Before** (main): the medieval map cut "MONGOL EMP…", "…LUS" and "HOLY ROMAN EMPIRE"; the early modern map showed no names.

| Medieval before | Early modern before | Medieval with the side card open |
|---|---|---|
| <img src="https://github.com/francisbrero/world-maths/blob/0af2a3a128f01f53bfd6dcb3bb17bc7e13b89fa5/docs/dev/completed/issue-41/evidence/before-laptop-medieval.png?raw=true" width="300"> | <img src="https://github.com/francisbrero/world-maths/blob/0af2a3a128f01f53bfd6dcb3bb17bc7e13b89fa5/docs/dev/completed/issue-41/evidence/before-laptop-early-modern.png?raw=true" width="300"> | <img src="https://github.com/francisbrero/world-maths/blob/0af2a3a128f01f53bfd6dcb3bb17bc7e13b89fa5/docs/dev/completed/issue-41/evidence/laptop-medieval-card-open.png?raw=true" width="300"> |

- **No cut-off region name on any level at 1280x800 or 390x844** -> pass. The browser check above, the screenshots, and `levels.test.ts`, which checks on every level that the names are whole on a laptop and a phone (estimated widths).
- **Every level shows at least two readable region names at laptop width** -> pass. Shown on a laptop: Ancient 8, Medieval 7, Early modern 5, 18th and 19th centuries 7, 20th century 9. `levels.test.ts` fails when a level shows fewer than two.
- **`npm run verify` passes** -> pass, 213 tests, after rebasing on origin/main at 414f238 (#54, #55).
- Unit tests: `fitRegions` (each edge, off-map place, too wide, overlap) and `layoutMap` (a crowded name hidden, the edge room the same in CSS px at any scale). The WorldMap test checks that off-map names are hidden and the rest are whole, with names moved on both axes. Each new check failed when I broke the code it guards: no shift, no off-map check, no overlap check, no room around pins, no early modern European names, no modern names, the x or y shift dropped in WorldMap, the pad in map units.
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: S/M. 121 production lines of code in 3 files (`labels.ts` 64, `WorldMap.tsx` +31/-17, `maps.ts` 2), 101 lines of map data, 18 of docs. Plus 142 test lines.

## Review

Round 1 used `hg:code-reviewer` (Codex), with MATERIAL_FINDINGS false. I fixed its three test findings: bounds are now checked on the phone too, the WorldMap test covers vertical moves, and a duplicated test became a scale test. I kept one minor point, a cap on how far a name moves. The place must be on the map and the text is centred on it, so a name already moves at most half its width plus the edge room. Round 2 was my own review after rebasing on #54 and #55, with nothing material.

## Known limits and follow-ups (not blocking)

- On a phone, region names are about 4px tall: whole, but too small to read. The issue asks for readable names on a laptop only. Drawing them at a fixed CSS size would be a new issue.
- #42 shrinks to Gurjara and moving Kerala, Al-Andalus and Byzantium onto land. Al-Andalus is hidden on era 2 for now because its place is in the Atlantic, off the frame.
- #40 (Göttingen and Halle dots touching on a phone) is unchanged.

## Rollback

Revert the merge commit. Saved progress isn't touched.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
