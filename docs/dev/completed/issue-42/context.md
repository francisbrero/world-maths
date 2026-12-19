# Issue #42 context

## Decisions

- Worktree: accepted the session's worktree, branch feat/issue-42-region-names-on-land from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- Scope per the owner's comment on #42: the European names came in #56; here Gurjara, Kerala, Al-Andalus, Byzantium and a fixed CSS size for region names. decided by: issue comment
- Region names are 10 CSS px on every screen (`--map-region-size` in index.css). Laptop names were about 9.3 px, phone names about 3.7 px. decided by: default
- A region name needs 4 CSS px of room round every dot, ring and pin name, at any scale (was 6 map units: about 5.6 px on a laptop, 2 px on a phone). decided by: default (6 px hid one more name on the medieval phone map)
- The Abbasid Caliphate moves too: its place (23 N, 36 E) was in the Red Sea, and the acceptance says no name in the sea. It sits at 22 N, 48 E, the widest land in Arabia, the only spot near its pins where the long name fits on land clear of Baghdad. decided by: default
- Kerala at 12.6 N, 77.0 E: the Sangamagrama pin covers Kerala itself, so the name sits on the peninsula just north-east of Kerala's northern end, where it is clear of the pin and on land. decided by: default
- Gurjara at 27.8 N, 74 E, over Rajasthan just above the Bhillamala pin. decided by: default
- Al-Andalus at 40.3 N, 4.6 W (inland Spain, near Toledo), Byzantium at 39.2 N, 33.5 E (central Anatolia). decided by: default
- Phones show fewer region names: only those with room clear of the pins at a readable size. decided by: consequence of the issue's fixed-size ask
- Chrome quirk: after setting `--map-unit` on the map, SVG text's computed font size and getBBox still give the old size in the same task. WorldMap scales each measured box from the size it was drawn at to the new size instead of re-measuring. decided by: default

## Region names and their sources

Same sources as #30 (docs/dev/completed/issue-30/context.md):
- Gurjara: MacTutor Brahmagupta, "the lands ruled by the Gurjara dynasty"; Bhillamala was its capital.
- Kerala: MacTutor Madhava, "born near Cochin on the coast in the Kerala state".
- Al-Andalus: MacTutor Arabic mathematics, the Islamic empire "to include most of Spain"; Toledo was in Al-Andalus until 1085.
- Byzantium: Wikipedia, the empire held Anatolia for most of the era and ended in 1453.
- Abbasid Caliphate: MacTutor al-Khwarizmi; the caliphate held Arabia, including Mecca and Medina.

## Gates

Gate 1: not asked (background session); requirements per the scope comment, size S
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: #41 (merged as #56). Base: main, rebased on #57 (#40)
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Background session, short plan; CLAUDE.md keeps plans short.

## Code Review

Round: 1/1
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: true
- [high] [out-of-scope] England hidden on the early-modern laptop map, no must-show for era 3 → kept: hidden on main too since #57 (the Cambridge name covers it); follow-up
- [high] the land test checks each name's place, not its drawn text → kept: the test checks the place; the browser check and screenshots show the drawn names on land, with Al-Andalus and Kerala touching a coast at most
- [major] the sizing test mocks the CSS, so deleting the font-size rule stays green → kept: jsdom loads no CSS; the browser check measures every shown name 11 px tall on both screens
- [major] Kerala at 12.8 N, 77.8 E is Bengaluru, outside Kerala → fixed: moved to 12.6 N, 77.0 E, as near Kerala as the pin and the coast allow
- [minor] Abbasid Caliphate in the Empty Quarter → kept: tried 29.5 N, 40.5 E (nearer Iraq); the name then crosses the Gulf of Aqaba and the Persian Gulf

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Test Evidence

- levels.test.ts: every region name of every level's base map sits on land (Natural Earth land, geoContains); the medieval laptop map shows Al-Andalus, Byzantium, Gurjara and Kerala; region names estimated at 10 CSS px are whole on a laptop and a phone.
- labels.test.ts: a dot 3 CSS px under a region name hides it and 6 CSS px leaves it, at 1 and 2 px per map unit.
- WorldMap.test.tsx: the map sets `--map-unit` to map units per CSS pixel; names are laid out at their CSS size whether or not the browser has applied it yet.
- Each new check failed on a break of what it guards: room in map units again (1), no box scaling (1), no `--map-unit` (2), the medieval map from main (5: four names in the sea, the laptop must-show).
- npm run verify: pass, 299 tests, after rebasing on origin/main at b9cc36c (#57).

## Story Evidence

- npx vite, playwright-core driving local Google Chrome headless, 1280x800 and 390x844 at 2x, reduced motion, each level opened with the levels before it done. Per level, the script reads every region name's getBoundingClientRect against the map's, the dots and the pin names: no shown name is cut or under a dot or pin name, and every shown name is 11 px tall (10 px type) on both screens.
- Names shown, laptop: Ancient 8, Medieval 9 (was 7), Early modern 4, 18th and 19th centuries 7, 20th century 9. Phone: 1, 3, 0, 5, 3.
- evidence/{laptop,phone}-<level>.png; before (main at 3b207f6): evidence/before-laptop-medieval.png, before-phone-medieval.png, before-phone-early-modern.png.

## Docs Impact

- docs/content.md: region names at one CSS size, fewer on phones; names placed on land and the land test; `mustShow`.
- storyline.md: N/A (no decision row covers region names).

## Size

Measured: S, prod 20 lines of code in 5 files (WorldMap.tsx +15/-2, labels.ts 3, WorldMap.css 3, index.css 2), 13 lines of map data, docs 8; tests 75 lines. source: numstat
