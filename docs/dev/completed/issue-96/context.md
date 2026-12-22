# Issue #96 context

## Decisions

- Worktree: accepted the session's worktree, branch fix/issue-96-phone-labels from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- Room for region names on phones comes from other places in the map files (`alternatives`), not a smaller size: names stay 10 CSS px. decided by: default (the issue's first option)
- Alternatives: Scythia 49 N 42 E (a degree north of its first place), Persia 29.2 N 60.5 E (eastern Iran), China 31 N 102.5 E (Sichuan), France 45.8 N 2.4 E (Auvergne). decided by: default
- Spain added to the early modern map at 40.4 N 3.7 W (Madrid): on Era 3's phone map only France and a name in Iberia have room. The crowns of Castile and Aragon were united from 1479, inside Era 3 (c. 1450 to 1700). decided by: default
- England at 53.0 N 2.6 W (Cheshire and Shropshire): the only spot on land clear of the Cambridge pin and its name at the laptop zoom. The name reaches into north Wales, part of the Kingdom of England since the Laws in Wales Acts of 1535 and 1542. decided by: default
- Scotland at 57.0 N 4.0 W (the Highlands): fully on land. decided by: default
- Dutch Republic at 53.1 N 7.1 E (east Groningen): the best spot inside the Republic. At the laptop zoom the name (97 px) is wider than the Republic's land between the coast and the Leiden pin, so its first letters still cross the Frisian coast (about 80% on land, was about 65%). decided by: default
- Pin name widths in the content test come from a table of Inter's letter widths measured in Chrome, plus 3%, instead of 0.6em a letter: the old estimate was 0.48 to 0.69em off and found no clean layout at 328 px where the browser had one. decided by: default
- Pin names: above or below a dot can slide in 8 steps between flush left and flush right; the cost of a name nearer another dot grows with how much nearer; a full search (200,000 steps) runs after the one-label-at-a-time search, as Era 4 on a phone needs London's and Göttingen's names to move together. decided by: default
- WorldMap lays out again on `document.fonts` `loadingdone`: names measured in the fallback font made the layout vary between loads. decided by: default
- Arabia needs no alternative: it shows on phones only where it is. decided by: default

## Gates

Gate 1: not asked (background session); requirements taken as written, size M
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: none. Base: main
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Background session, short plan; CLAUDE.md keeps plans short.

## Code Review

Round: 1/1
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: true
- [high] Dutch Republic still crosses the coast → kept as a decision: no spot inside the Republic keeps the whole name on land at the laptop zoom; options in the PR
- [high] pin-name tests used placeLabels without the region names, as layoutMap does → fixed: one layout() helper runs layoutMap for both describes; new checks for pin names inside the map and off shown region names, and region names off dots and each other
- [major] no mustShow for Era 3 → fixed: Scotland, England and Dutch Republic must show on a laptop (England at its old place fails the test)

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Test Evidence

- levels.test.ts: a small phone screen (328 px map); at least two region names on every screen; pin and region checks on layoutMap's layout; pin names inside the map and off region names; every alternative on land; Era 3 must-show names.
- labels.test.ts: a label slides along above its dot in a tight row; two labels move together (Era 4 on a 390 px phone, browser sizes); a region name takes the first clear alternative, or hides.
- WorldMap.test.tsx: France drawn at its alternative when a pin covers its first place; names laid out again on loadingdone.
- Each new check failed on a break of what it guards: no slide steps (6 fail), no full search (1), no alternatives passed by WorldMap (1), no font listener (1), England at its old place (1).
- npm run verify: pass, 1004 tests.

## Story Evidence

- npx vite, playwright-core driving local Google Chrome headless at 2x, reduced motion, 1280x800, 390x844 and 360x780, each level opened with the levels before it done. Per level the script reads every region name, dot and pin name's getBoundingClientRect: no name cut by the map, no overlap between names, names and dots, and every pin name nearer its own dot than any other. Run three times: same names each time, except China on Era 5 at 360 px (shown in some runs).
- Region names shown, laptop / 390 / 360: Ancient 8 / 3 / 2 (were 8 / 1 / 0), Medieval 9 / 3 / 2 (9 / 3 / 1), Early modern 6 / 2 / 2 (4 / 0 / 0), 18th and 19th centuries 7 / 5 / 5, 20th century 9 / 3 / 3.
- evidence/{laptop,phone,small}-<level>.png; before: evidence/before-*.png (main at ac3bb09).

## Docs Impact

- docs/content.md: alternatives, the three screens, the width table, region names on every screen.
- storyline.md: N/A (no decision row covers map labels).

## Size

Measured: M, prod about 180 lines in 4 engine files (labels.ts +127/-45, WorldMap.tsx +20/-8, maps.ts 2) and textWidth.ts 30; map data 40; docs 27; tests about 200. source: numstat
