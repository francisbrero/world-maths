## Summary

Closes #6. **Complete for this slice.** Each level now draws the base map its `map` field names, and the map fades in when the player moves to the next level. There is a new `ancient-world` base map: a parchment-coloured map of the land with no modern borders, a graticule, and region names of the era (Italy, Greece, Scythia, Egypt, Mesopotamia, Arabia, Persia, India, China). Level 1 (Alexandria) uses it, level 2 (Babylon) keeps `modern-world`, and the Ancient content level from #21 moves to `ancient-world`, as `docs/content/eras.md` already lists for Era 1.

**For the reviewer:** I did not use `historical-basemaps`, the source the issue suggests, because it is GPL-3.0 and this repo has no licence yet. Bundling it would put the deployed game under the GPL. So the ancient map has no historical borders, only region names. If you are fine with GPL-3.0, historical borders can be a follow-up.

**What changes**

- `src/engine/maps.ts`: the registry maps a base map id to `{ theme, shapes, labels, graticule }`. The lookup only matches its own keys, so a level naming `constructor` fails like any unknown id.
- `src/engine/WorldMap.tsx` / `.css`: draws the named base map, the graticule and region names. Region names are placed from lat/long with the same projection as pins. The ancient theme gets parchment colours. A 600 ms fade-in runs when the map mounts, and is off under `prefers-reduced-motion`.
- `src/App.tsx`: one line, `key={level.id}` on `WorldMap`, so a new level remounts the map and the fade plays.
- `src/content/maps/ancient-world.json` (new): the region names as `{ name, lat, lon }`. They are content, so no place name sits in engine code.
- `src/content/levels/01-placeholder.json` and `03-ancient.json`: `map` set to `ancient-world`.
- `docs/content.md`: the Base maps section lists both maps, their data source and licence, and where the region names live.

## Map data and licence

- Shapes: [Natural Earth](https://www.naturalearthdata.com/) 1:110m. `modern-world` uses the admin-0 countries, `ancient-world` the land. Natural Earth is public domain. It ships through the `world-atlas` npm package (ISC licence), which was already a dependency from #2. No new dependency.
- Region names: written by hand for this PR. Positions are rough centres of each region, nudged so that no two names overlap at the default map size.

## Decisions I made (change any)

1. Natural Earth land with region names, not `historical-basemaps` (GPL-3.0).
2. The ancient map uses today's coastlines with a parchment look, a graticule and nine region names in English. They span the era: Persia dates from the Achaemenid period, Scythia from about the 7th century BCE.
3. Region names live in `src/content/maps/ancient-world.json`, read by the engine registry.
4. Level 1 uses `ancient-world` and level 2 uses `modern-world`, so the placeholders go from ancient to modern.
5. The Ancient content level (`03-ancient.json`) switches to `ancient-world`.
6. The transition is a 600 ms fade-in of the map on every level change, and on first load.

## Evidence

- **Level 1 and level 2 show visibly different base maps** -> pass. In headless Chrome against `npm run dev`: [level 1, ancient](https://github.com/francisbrero/world-maths/blob/e33ed06ae9bd1d77b6761cbb6439b3f952dd6564/docs/dev/active/issue-6/evidence/1-level1-ancient.png) and [level 2, modern](https://github.com/francisbrero/world-maths/blob/e33ed06ae9bd1d77b6761cbb6439b3f952dd6564/docs/dev/active/issue-6/evidence/3-level2-modern.png). After Next level the map's opacity was 0.38 at 150 ms ([mid-fade](https://github.com/francisbrero/world-maths/blob/e33ed06ae9bd1d77b6761cbb6439b3f952dd6564/docs/dev/active/issue-6/evidence/2-fading-in.png)) and 1 at about 1 s. [The Ancient content level on the ancient map](https://github.com/francisbrero/world-maths/blob/e33ed06ae9bd1d77b6761cbb6439b3f952dd6564/docs/dev/active/issue-6/evidence/4-level3-ancient-content.png).
- Tests, each seen failing on a mutation:
  - `WorldMap.test.tsx` draws each base map. It fails when region names aren't rendered.
  - `WorldMap.test.tsx` places region names from lat/long. It fails when lat and lon are swapped. Pins are checked on both maps.
  - `levels.test.ts` checks that every level names a known base map. It fails on `"nowhere"` and on `"constructor"`.
  - `levels.test.ts` checks that the placeholder levels use ancient then modern. It fails when level 1 is set back to `modern-world`.
  - `App.test.tsx` draws each level on its own map, on a new map element. It fails when `key={level.id}` is removed.
- **`npm run verify` passes** -> pass, 73 tests, after rebasing on `origin/main` (#20, #21, #23, #24).
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: M, 161 production lines in 7 files (49 of them the region-name JSON, 51 CSS), plus 61 test lines.

## Review

One round with `hg:code-reviewer` (Codex), MATERIAL_FINDINGS false. Fixed:
- two missing red-on records;
- the inherited-key lookup;
- region names too small (8px, now 10px);
- "Carthage", a city among regions, replaced by Italy;
- Egypt's name moved north.

Accepted: the ancient map is today's land with a period look, not historical borders (see the licence note above).

## Follow-ups (not blocking)

- Pins crowd at world scale: on the Ancient level, the Alexandria, Babylon and Thebes labels overlap one another and cover some region names. A per-level zoom or label placement would fix it. This is not new; the modern map has the same overlap.
- `medieval-world` and `early-modern-world` from `eras.md` (more than two base maps is out of scope here).

## Rollback

Revert the merge commit. No saved progress is involved.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
