## Summary

Closes #42. **Complete for this slice**, the scope left after #56 took the European names. Region names are now drawn at one CSS size, 10px, on a phone as on a laptop, so they're readable on phones instead of about 4px tall. On the medieval map, Gurjara is back above Bhillamala, and Al-Andalus, Byzantium, Kerala and the Abbasid Caliphate (also in the sea) now sit on land. The medieval laptop map shows all 9 of its names, up from 7.

**What changes**

- `src/engine/WorldMap.css`, `src/index.css`: region names are `--map-region-size` (10px, a new map token) times `--map-unit`, the map units per CSS pixel, which undoes the SVG's scaling.
- `src/engine/WorldMap.tsx`: sets `--map-unit` whenever the map is laid out, then measures each name at its new size. Chrome still reports the old font size and box right after the variable changes, so each measured box is scaled from the size it was drawn at.
- `src/engine/labels.ts`: a region name keeps 4 CSS px clear of dots and pin names at any scale. It was 6 map units.
- `src/content/maps/medieval-world.json`: Gurjara added; Al-Andalus, Byzantium, the Abbasid Caliphate and Kerala moved.
- `src/content/levels/levels.test.ts`: every region name's place must be on land; the medieval laptop map must show Al-Andalus, Byzantium, Gurjara and Kerala; region widths are estimated at the fixed size.
- `docs/content.md`: names at one size and fewer on phones, places on land, `mustShow`.

## Decisions I made (change any)

1. **10px on every screen.** Laptop names were about 9.3px, so the laptop look barely changes; phones go from about 4px to 10px.
2. **Phones show fewer region names.** A readable name needs room clear of the pins, so crowded levels lose names on a phone: Ancient shows 1, Medieval 3 and Early modern none (they showed 3, 7 and 3, about 4px tall). The 18th and 19th centuries show 5 and the 20th century 3.
3. **4px of room round pins.** With 6px the medieval phone map lost one more name.
4. **The Abbasid Caliphate moves too.** Its place was in the Red Sea, and the issue says no name in the sea. The long name fits on land only across Arabia's widest part (22°N, 48°E), which the caliphate ruled (Mecca and Medina). Nearer Iraq it crosses the Gulf of Aqaba and the Persian Gulf.
5. **Kerala sits just north-east of Kerala.** The Sangamagrama pin covers Kerala itself, so the name is at 12.6°N, 77.0°E, on the peninsula just above the pin. The name's west end touches the coast.
6. **Where the others went.** Gurjara over Rajasthan above Bhillamala (27.8°N, 74°E). Al-Andalus in inland Spain near Toledo (40.3°N, 4.6°W), in Al-Andalus until 1085. Byzantium in central Anatolia (39.2°N, 33.5°E).

Sources are as #30 recorded them: MacTutor's Brahmagupta page for Gurjara ("the lands ruled by the Gurjara dynasty"), Madhava for Kerala, the Arabic mathematics overview for Al-Andalus, al-Khwarizmi for the Abbasids, and Wikipedia for Byzantium.

## Evidence

Headless Chrome (playwright-core with local Google Chrome) against `npm run dev`, at 1280x800 and 390x844, each level opened with the levels before it done. For every level and both sizes, the script compares each shown region name's `getBoundingClientRect` with the map's, the dots' and the pin names'. On every level, at both sizes, no shown name is cut or under a dot or pin name, and each is 11px tall (10px type) on a laptop and on a phone.

| | Laptop 1280x800 | Phone 390x844 |
|---|---|---|
| 2 Medieval, after | <img src="https://github.com/francisbrero/world-maths/blob/190ed47d890243efe7a088bae4d81a87292e7dbc/docs/dev/completed/issue-42/evidence/laptop-medieval.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/190ed47d890243efe7a088bae4d81a87292e7dbc/docs/dev/completed/issue-42/evidence/phone-medieval.png?raw=true" width="180"> |
| 2 Medieval, before | <img src="https://github.com/francisbrero/world-maths/blob/190ed47d890243efe7a088bae4d81a87292e7dbc/docs/dev/completed/issue-42/evidence/before-laptop-medieval.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/190ed47d890243efe7a088bae4d81a87292e7dbc/docs/dev/completed/issue-42/evidence/before-phone-medieval.png?raw=true" width="180"> |
| 3 Early modern, after | <img src="https://github.com/francisbrero/world-maths/blob/190ed47d890243efe7a088bae4d81a87292e7dbc/docs/dev/completed/issue-42/evidence/laptop-early-modern.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/190ed47d890243efe7a088bae4d81a87292e7dbc/docs/dev/completed/issue-42/evidence/phone-early-modern.png?raw=true" width="180"> |
| 4 18th and 19th centuries | <img src="https://github.com/francisbrero/world-maths/blob/190ed47d890243efe7a088bae4d81a87292e7dbc/docs/dev/completed/issue-42/evidence/laptop-18th-19th-centuries.png?raw=true" width="420"> | <img src="https://github.com/francisbrero/world-maths/blob/190ed47d890243efe7a088bae4d81a87292e7dbc/docs/dev/completed/issue-42/evidence/phone-18th-19th-centuries.png?raw=true" width="180"> |

The other levels are in `docs/dev/completed/issue-42/evidence/`.

- **The new names show and are readable at Era 2's and Era 3's zoom on a laptop** -> pass. Era 2 shows Gurjara, Kerala, Al-Andalus and Byzantium (`levels.test.ts` fails if any is hidden). Era 3 shows Scotland, the Dutch Republic, France and the Papal States. England is hidden by the Cambridge pin's name, as on main since #57 (see follow-ups).
- **No region name sits in the sea or under a pin** -> pass. Every name's place is on Natural Earth land (`levels.test.ts`, all maps), and the browser check finds no name under a dot or a pin name. The drawn text of Al-Andalus and Kerala touches a coast at most.
- **`npm run verify` passes** -> pass, 299 tests, after rebasing on origin/main at b9cc36c (#57).
- Each new check failed when I broke the code it guards: the room back in map units, no box scaling, no `--map-unit`, and the medieval map from main (four names in the sea, the must-show names hidden).
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: S. 20 production lines in 4 files, 13 lines of map data, 8 of docs, 75 of tests.

## Review

`hg:code-reviewer` (Codex), one round, MATERIAL_FINDINGS true. Fixed: Kerala had been placed at Bengaluru and now sits as near Kerala as the pin and coast allow. Kept, with reasons:
- England is hidden on Era 3. This was already the case on main and is outside this slice.
- The land test checks each name's place, not its drawn text. The browser check covers the drawn text.
- The size test mocks the CSS, since jsdom loads none. The browser check measures the real size.
- The Abbasid Caliphate stays in southern Arabia. Nearer Iraq it crosses two seas.

## Known limits and follow-ups (not blocking)

- On a phone, Era 3 shows no region names and Era 1 shows one. They need spots clear of the crowded pins, or a smaller phone size.
- England is hidden on Era 3 on a laptop since #57: the Cambridge pin's name sits on it.
- The Dutch Republic and Scotland names on Era 3 cross a coastline, though their places are on land.

## Rollback

Revert the merge commit. Saved progress isn't touched.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
