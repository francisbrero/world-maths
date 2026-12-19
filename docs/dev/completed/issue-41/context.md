# Issue #41 context

## Decisions

- Worktree: accepted the session's worktree, branch fix/issue-41-region-names from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- A name cut by the edge is moved inside when its place is on the map, and hidden when its place is off it. decided by: default (the issue allows either)
- Two region names that would overlap: the one listed first in the map file wins. decided by: default
- A region name needs 6 map units of room from every dot and pin name (it scales with the name, so phones aren't emptied). decided by: default
- The edge room is 6 CSS px, so names stay clear of the frame's rounded corners at any width. decided by: default
- Eras 4 and 5 (`modern-world`) get names of today's countries: storyline decision 4, "the modern era shows modern countries". Russia sits at the Urals so it shows on both eras. decided by: default
- Era 3 (`early-modern-world`) gets the five names #42 lists: Scotland, England, Dutch Republic, France, Papal States. #42 keeps Gurjara and moving Kerala, Al-Andalus and Byzantium onto land. decided by: default (the acceptance needs two names on every level)
- Mesopotamia and Persia moved about a degree off the Babylon pin, so the new room rule doesn't hide them. decided by: default
- Phone region names stay 10 map units (about 4px). They don't cut, but they are too small to read; out of scope (the acceptance asks for readable names on a laptop). decided by: default

## Region names and their sources

eras.md's rule is MacTutor first, then a museum or encyclopedia page. Early modern names, from the MacTutor pages eras.md cites for era 3:
- Scotland: MacTutor Napier, "a Scottish scholar", born at "Merchiston Castle, Edinburgh, Scotland".
- England: MacTutor Newton, born "Woolsthorpe, Lincolnshire, England".
- Dutch Republic: MacTutor Descartes says he "chose Holland"; the state's name (1581/1588 to 1795) is Wikipedia's.
- France: MacTutor Fermat, born "Beaumont-de-Lomagne, France".
- Papal States: MacTutor Ferro, died "Bologna, Papal States (now Italy)"; MacTutor Bombelli, marshes "which belonged to the Papal States".
Modern names are today's countries on today's borders (Natural Earth), so they need no source.

## Gates

Gate 1: not asked (background session); requirements taken as written, size S/M
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: #48 (merged as #53). Base: main
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Background session, short plan; CLAUDE.md keeps plans short.

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
Reviewed head: 56d943f (before the rebase on #54 and #55)
MATERIAL_FINDINGS: false
- [major] region-name bounds checked on a laptop only → fixed: levels.test.ts checks both screens, two names on a laptop only (red when fitRegions stops shifting)
- [major] WorldMap test checked horizontal shifts only → fixed: tall test boxes, y bounds checked, a name moved vertically required (red when the y shift is dropped)
- [minor] layoutMap edge test duplicated the fitRegions anchor test → replaced with a scale test: the edge room stays 6 CSS px (red when the pad is in map units)
- [minor] no limit on how far a name moves → kept: the place must be on the map and the text is centred on it, so a name moves at most half its width plus the edge room

Round: 2/2
Reviewer: in-model (self), after the rebase on #54 and #55
MATERIAL_FINDINGS: false

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Test Evidence

- labels.test.ts: fitRegions leaves an inside name alone; moves a name cut by each edge inside, by the pad; hides a name whose place is off the map; hides one too wide; hides one that overlaps an earlier name. layoutMap hides a name a pin crowds and keeps the edge room in CSS px at any scale.
- WorldMap.test.tsx: modern-world draws its names; on a map framed on one place, names whose place is off the map are hidden, the others are whole, and some moved inside on each axis.
- levels.test.ts: on every level, region names are whole on a laptop and a phone, and at least two show on a laptop.
- Each new check failed on a break of what it guards: no shift (4 tests), no anchor check (2), no overlap check (1), no room around pins (1), no early modern European names (1), no modern names (2), WorldMap ignoring the x shift (1) or the y shift (1), pad in map units (1).
- npm run verify: pass, 213 tests, after rebasing on origin/main at 414f238 (#54, #55).

## Story Evidence

- npx vite, playwright-core driving local Google Chrome headless, 1280x800 and 390x844 at 2x, reduced motion, each level opened with the levels before it done. Per level, the script reads every region name's getBoundingClientRect against the map's: no shown name is cut, covered by a dot or a pin name on any level at either size.
- Every era: evidence/{laptop,phone}-{ancient,medieval,early-modern,18th-19th-centuries,20th-century}.png
- Before: evidence/before-laptop-medieval.png ("MONGOL EMP…", "…LUS", "HOLY ROMAN EMPIRE" cut), evidence/before-laptop-early-modern.png (no names).
- With the side card open (#54), the map narrows to 704px and the names are laid out again: evidence/laptop-medieval-card-open.png.
- Names shown on a laptop: Ancient 8, Medieval 7, Early modern 5, 18th and 19th centuries 7, 20th century 9.

## Docs Impact

- docs/content.md: how region names follow the frame, the order rule, the new test, the modern map's names.
- storyline.md: N/A (decision 4 already says the modern era shows modern countries).

## Size

Measured: S/M, prod 121 lines of code in 3 files (labels.ts 64, WorldMap.tsx +31/-17, maps.ts +2/-1), 101 lines of map data (modern-world.json 74 new, early-modern-world.json +25, ancient-world.json 2), docs 18; tests 142 lines. source: numstat

## Worktrees

/Users/francis/world-maths/.claude/worktrees/agent-a441dfb6088acb50a · fix/issue-41-region-names (own, accepted; created by the launching session)
