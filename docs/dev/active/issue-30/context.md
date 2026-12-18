# Issue #30 context

## Gates

Blockers: READY (Blocked by: none)
Base: main
Tracker: no Jira line, skipped
Plan review: skipped (CLAUDE.md, under about 200 lines)

## Decisions

See plan.md → Decisions (assumed defaults; the session could not ask the user).

## Region names and their sources

Checked against the MacTutor pages eras.md cites, then Wikipedia for dates where MacTutor does not name the state (Britannica refused automated fetches).

Medieval (c. 500 to 1450):
- Gurjara: MacTutor Brahmagupta, Bhillamala "the capital of the lands ruled by the Gurjara dynasty".
- Abbasid Caliphate: MacTutor al-Khwarizmi, "the fifth Caliph of the Abbasid dynasty", ruled from Baghdad; Wikipedia 750 to 1258.
- Khwarizm: MacTutor al-Khwarizmi, "Khwarizm south of the Aral Sea in central Asia".
- Mongol Empire: MacTutor al-Tusi, the Mongols and Hulegu, "Hulegu had made Maragheh his capital"; Wikipedia 1206 to 1368.
- Kerala: MacTutor Madhava, "born near Cochin on the coast in the Kerala state".
- Holy Roman Empire: MacTutor Fibonacci, "The Holy Roman emperor was Frederick II", who supported Pisa.
- Song China: MacTutor Qin Jiushao, "born at the time of the Nan (Southern) Sung dynasty"; Wikipedia 960 to 1279.
- Al-Andalus: MacTutor Arabic mathematics, the Islamic empire "to include most of Spain"; Wikipedia 711 to 1492.
- Byzantium: Wikipedia, the empire ended with the fall of Constantinople in 1453.
- Mali Empire: Wikipedia, c. 1235 to 1610, West Africa.

Early modern (c. 1450 to 1700), all inside the era per Wikipedia:
- Ottoman Empire (c. 1299 to 1922, Constantinople from 1453), Safavid Persia (1501 to 1736), Mughal Empire (1526 to 1857),
  Ming China (1368 to 1644; MacTutor Chinese overview names "the Ming dynasty"), Muscovy (the West's name for the Russian state,
  Tsardom 1547 to 1721), New Spain (1521 to 1821), New France (1534 to 1763), Songhai Empire (c. 1464 to 1591).

## Test Evidence

- WorldMap draws medieval-world and early-modern-world (theme, land without borders, graticule or not, region names equal to the map data) — src/engine/WorldMap.test.tsx — pass; red on: medieval theme set to ancient; red on: early-modern graticule off
- Every base map has its own theme and its own region names — pass; red on: medieval theme set to ancient; red on: early-modern labels set to the ancient ones
- Region names placed from lat/lon on all three historical maps, pins on all four — pass
- Every level names a known base map — src/content/levels/levels.test.ts (unchanged) — pass

## Story Evidence

- npm run dev with a temporary level file (not committed) holding the eras.md pins of era 2, then of era 3, Chrome headless via playwright-core at 1280x800:
  evidence/1-medieval-world.png, evidence/2-early-modern-world.png.
- Overlap check in the browser (getBoundingClientRect of region names, pin dots and pin names) at 1280 wide: no region name overlaps another or a pin. At 390 wide (phone) the fixed-size pins cover several names; same as ancient-world, and part of the crowded-pins issue (#29).

## Docs Impact

- docs/content.md: Base maps table lists the two new maps; region names section covers all three historical maps.
- storyline.md: N/A, decision 4 already covers per-level base maps.
