## Summary

Closes #30. **Complete for this slice.** Two new base maps, `medieval-world` and `early-modern-world`, built the way #6 built `ancient-world`: Natural Earth land with no borders, a look of their own, and the region names of their era read from `src/content/maps/<id>.json`. The era 2 and era 3 levels, merged as `modern-world` in #34 and #35, now name the maps `docs/content/eras.md` assigns them. All four base maps now look different from each other.

- **Medieval (c. 500 to 1450):** vellum land drawn in brown ink, a grey-green sea, no graticule, and region names in red like a manuscript's rubrics: Al-Andalus, Holy Roman Empire, Byzantium, Abbasid Caliphate, Khwarizm, Mongol Empire, Kerala, Song China, Mali Empire.
- **Early modern (c. 1450 to 1700):** an engraved sea chart with a pale blue sea, cream land, slate ink and a graticule. Region names: Ottoman Empire, Safavid Persia, Mughal Empire, Ming China, Muscovy, New Spain, New France, Songhai Empire.

**What changes**

- `src/engine/maps.ts`: registers both ids and adds the `medieval` and `early-modern` themes. It names no era or place.
- `src/engine/WorldMap.css`: the colours for each theme. `WorldMap.tsx` is unchanged.
- `src/content/maps/medieval-world.json`, `early-modern-world.json` (new): region names as `{ name, lat, lon }`.
- `src/content/levels/02-medieval.json` and `03-early-modern.json`: `map` changed, nothing else (one line each).
- `docs/content.md`: the Base maps table lists all four maps.

## Map data and licence

Same as #6. Shapes come from [Natural Earth](https://www.naturalearthdata.com/) 1:110m land (public domain), shipped by `world-atlas` (ISC licence), which was already a dependency. No GPL data and no historical borders. Region names were written by hand for this PR.

## Region names and their sources

eras.md's rule is MacTutor first, then a museum or encyclopedia page. Each name was checked against the MacTutor pages that eras.md cites, where those pages name the region or state:

- Abbasid Caliphate and Khwarizm: al-Khwarizmi
- Mongol Empire: al-Tusi, on the Mongols and Hulegu at Maragheh
- Kerala: Madhava
- Holy Roman Empire: Fibonacci, on Frederick II and Pisa
- Song China: Qin Jiushao
- Al-Andalus: the Arabic mathematics overview, which says "most of Spain"
- Ming China: the Chinese overview

Dates, and the names MacTutor doesn't give, were checked on Wikipedia, because Britannica refused automated fetches. **Byzantium, Mali Empire and the early modern names other than Ming rest on Wikipedia only.** Every name falls inside its era. Ming China ends in 1644, so it covers most of the era but not the last 56 years. The full list is in `docs/dev/completed/issue-30/context.md`.

## Decisions I made (change any)

1. Medieval look: vellum, brown ink, red region names, no graticule. Early modern look: an engraved sea chart with a graticule.
2. Region names span the era, as on `ancient-world`. The medieval map follows the eras.md locations plus Song China (the issue's example) and Mali.
3. **No European country names on the early modern map.** The era's six pins cover Western Europe at world scale, so names for France, England and the Dutch Republic would sit under them. The names go to the rest of the world of 1450 to 1700 instead.
4. **Gurjara is not on the medieval map.** MacTutor's Brahmagupta page names it, but the Bhillamala pin covers that land, and every spot clear of the pins was in the sea or in another region.
5. **Kerala sits in the Arabian Sea, just west of the Sangamagrama pin, on the same latitude.** The pin covers the coast, so this is the closest spot left clear. Al-Andalus sits half off the Portuguese coast and Byzantium in the Aegean south of Greece, for the same reason: the Pisa, Baghdad and Maragheh pins cover the rest. A per-level view (#29) would let these names move inland.
6. The era 2 and 3 levels switch to their maps in this PR, as the coordinator asked.

## Evidence

- **Both ids load, and a level file using either one shows a visibly different map: pass.** `npm run dev` in headless Chrome at 1280x800, with saved progress opening each level. The map root reports `medieval-world medieval` and `early-modern-world early-modern`.
- **No region name overlaps another name or a pin on a laptop screen: pass.** Checked in the browser with getBoundingClientRect on every region name, pin name and pin dot (each dot grown by 4px for its glow), using each level's own pins. At phone width (390px) the fixed-size pins cover several names, as they already do on `ancient-world`.
- Tests in `src/engine/WorldMap.test.tsx`, each seen failing on a mutation:
  - Each historical map is drawn with its theme, land shapes, graticule or none, and its region names. Fails when the medieval theme is set to `ancient`, and when the early modern graticule is turned off.
  - Every base map has its own region names. Fails when `early-modern-world` reuses the ancient names.
  - `levels.test.ts` already fails when a level names an unknown map.
- **`npm run verify`: pass** (10 files, 117 tests, build), after rebasing on `origin/main` at d1e6462 (#32 to #35).

Medieval level on `medieval-world`:

![medieval](https://github.com/francisbrero/world-maths/blob/71b5f09ef1c3664d6fd548dc7056b92b915994f2/docs/dev/active/issue-30/evidence/1-medieval-world.png?raw=true)

Renaissance and early modern level on `early-modern-world`:

![early modern](https://github.com/francisbrero/world-maths/blob/71b5f09ef1c3664d6fd548dc7056b92b915994f2/docs/dev/active/issue-30/evidence/2-early-modern-world.png?raw=true)

Size: S. About 170 production lines in 7 files: 51 of CSS, 93 of region-name JSON, 22 in `maps.ts`, 2 in the level files and 8 in docs. Plus 17 test lines.

## Review record

- Plan review: skipped. CLAUDE.md skips it for changes under about 200 lines.
- Code review round 1 (`hg:code-reviewer`, external Codex): MATERIAL_FINDINGS true.
  - The source record leaned on Wikipedia without saying so. Fixed: the section above names which names rest on Wikipedia.
  - Gurjara, Kerala and four other names sat off their regions. Fixed: Khwarizm, the Holy Roman Empire and Muscovy were moved and Gurjara was dropped. Kerala, Al-Andalus and Byzantium were accepted where they are (decision 5).
  - Duplicate test cases. Fixed: trimmed.
  - The `npm run verify` record was missing. Fixed: added above.
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

## Follow-ups (not blocking)

- When #29 adds a per-level view, the early modern map could get European names (France, England, Scotland, the Dutch Republic, the Papal States), Gurjara could come back, and Kerala, Al-Andalus and Byzantium could move inland.

## Rollback

Revert the merge commit. Levels 2 and 3 go back to `modern-world`. No saved progress is involved.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
