# Issue #30 context

## Gates

Blockers: READY (Blocked by: none)
Base: main (rebased on origin/main at d1e6462, after #32, #33, #34, #35)
Tracker: no Jira line, skipped
Plan review: skipped (CLAUDE.md, under about 200 lines)

## Decisions

See plan.md → Decisions (assumed defaults; the session could not ask the user).

## Region names and their sources

eras.md's rule is "MacTutor first, then a museum or encyclopedia page". Each name was checked against the MacTutor pages eras.md cites for the era where they name the region or state. For names MacTutor does not give, and for every date range, the encyclopedia is Wikipedia: Britannica refused automated fetches from this session. Names checked on Wikipedia only: Byzantium, Mali Empire, and the early modern names except Ming.

Medieval (c. 500 to 1450):
- Abbasid Caliphate: MacTutor al-Khwarizmi, "the fifth Caliph of the Abbasid dynasty", ruled from Baghdad; Wikipedia 750 to 1258.
- Khwarizm: MacTutor al-Khwarizmi, "Khwarizm south of the Aral Sea in central Asia".
- Mongol Empire: MacTutor al-Tusi, the Mongols and Hulegu, "Hulegu had made Maragheh his capital"; Wikipedia 1206 to 1368.
- Kerala: MacTutor Madhava, "born near Cochin on the coast in the Kerala state".
- Gurjara (MacTutor Brahmagupta, "the lands ruled by the Gurjara dynasty") was dropped after review: at world scale the Bhillamala pin covers Gujarat and southern Rajasthan, and every clear spot was in the sea or another region.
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
- Every base map has its own region names — pass; red on: early-modern labels set to the ancient ones
- Every level names a known base map — src/content/levels/levels.test.ts (unchanged) — pass
- npm run verify after rebasing on origin/main (d1e6462) and the review fixes: pass (117 tests, build); after rebasing on #36 as well: pass (125 tests, build)

## Story Evidence

- After rebasing on the era 2 and era 3 levels (#34, #35), 02-medieval.json now names medieval-world and 03-early-modern.json early-modern-world, as eras.md assigns.
- npm run dev, Chrome headless via playwright-core at 1280x800, saved progress opening each level: the Medieval level on medieval-world (evidence/1-medieval-world.png), the Renaissance and early modern level on early-modern-world (evidence/2-early-modern-world.png); the map root reports data-map and data-theme medieval / early-modern.
- Overlap check in the browser, with each level's own pin names (getBoundingClientRect of region names, pin names, and pin dots grown by 4px for their glow) at 1280 wide: no region name overlaps another or a pin. At 390 wide (phone) the fixed-size pins cover several names; same as ancient-world, and part of the crowded-pins issue (#29).

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer (external, codex hg)
MATERIAL_FINDINGS: true
- [high] region-name sources lean on Wikipedia, not recorded as such → fixed: the sources section says which names rest on Wikipedia and why (Britannica blocked)
- [major] Gurjara and Kerala sat in the Arabian Sea, far from their land → Gurjara dropped (no clear spot on its land); Kerala kept just west of the Sangamagrama pin on its latitude, the closest spot the pin leaves clear (accepted, see PR)
- [major] theme-uniqueness assertion duplicated the per-map theme checks → fixed: removed
- [major] region and pin placement repeated on every map → fixed: back to the representative cases from #6
- [major] no npm run verify record → fixed: recorded above
- [minor] Al-Andalus, Byzantium, Khwarizm, Holy Roman Empire off their region; dots' glow clipping names → fixed: Khwarizm south of the Aral Sea (43.2, 63), Holy Roman Empire over Germany (51, 11); overlap check now grows dots by 4px. Al-Andalus stays half off the Portuguese coast and Byzantium in the Aegean south of Greece: the Pisa, Baghdad and Maragheh pins cover Iberia's east and Anatolia (accepted)
- [minor] Muscovy near the Urals → moved to (61.5, 42), north of Moscow, the closest spot clear of the Edinburgh pin name; Ming China kept (ruled most of the era, to 1644)

## Docs Impact

- docs/content.md: Base maps table lists the two new maps; region names section covers all three historical maps.
- storyline.md: N/A, decision 4 already covers per-level base maps.

## PR

PR: https://github.com/francisbrero/world-maths/pull/38
CI: none in this repo; npm run verify is the gate
