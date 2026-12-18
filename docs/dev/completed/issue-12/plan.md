# Plan: issue #12, Content: list the eras and their locations

## Summary

Write `docs/content/eras.md`: the five eras of World Maths in play order, each with its name, period, base map and 3 to 6 locations. Each location carries lat/long, the breakthrough, the people involved, an approximate date and one or two reliable sources, and every fact is checked against those sources before the PR.

## Scope check

- Docs only. No engine code, no level JSON (#11, #1), no card text or questions (#13).
- Invariants: storyline.md decision 4 (each level names its base map), decision 9 (the eras list is #12), REVIEW.md failure 4 (no wrong date, person, place or attribution). AGENTS.md rule 7: when unsure of a date or attribution, say so rather than guess.

## Stories

- Story 1: the content author opens `docs/content/eras.md` and finds each era in play order with its base map and 3 to 6 locations, every date, person and attribution traced to a listed source.

## Reuse scan

- `storyline.md` Content track and decisions 4 and 9: reused as the frame (era = level, base map per level). Nothing else in the repo holds content yet (`src/content/` doesn't exist on main).

## Smallest change

We will not: write level JSON, pick map image files, write card text or questions, or add any code or tests. One new markdown file plus a one-line pointer in storyline.md decision 9.

## Mirror sites

none — `git grep -n -F 'docs/content' -- . ':!docs/dev'`

## Stale words

the eras list is #12 — `git grep -n -F 'the eras list is #12' -- . ':!docs/dev'`

## Size estimate

- Phase 1: 0 prod lines, 0 prod files (docs only, ~350 lines of markdown).
- Phase 2: 0 prod lines (fact check edits to the same file, one line in storyline.md).
- Total: 0 prod lines, 0 prod files → S (matches P1).

## Era and location list (the content to research)

Base map ids (assumed default): `ancient-world`, `medieval-world`, `early-modern-world`, `modern-world`.

1. **Ancient** (c. 3000 BCE – 500 CE), `ancient-world`: Babylon (Old Babylonian sexagesimal place value, YBC 7289 and Plimpton 322, c. 1800 BCE); Thebes, Egypt (Rhind papyrus, scribe Ahmes, c. 1550 BCE); Alexandria (Euclid's Elements, c. 300 BCE); Syracuse (Archimedes, bounds on π, c. 250 BCE); Kusumapura/Pataliputra (Aryabhata, Aryabhatiya, 499 CE); Jiankang/Nanjing (Zu Chongzhi, π to 7 decimals, 5th century CE).
2. **Medieval** (c. 500 – 1450), `medieval-world`: Bhillamala/Bhinmal (Brahmagupta, rules for zero, 628); Baghdad (al-Khwarizmi, al-jabr, c. 820); Maragheh, Persia (Nasir al-Din al-Tusi, trigonometry as its own subject, c. 1260); Sangamagrama, Kerala (Madhava, infinite series for π, c. 1400); Pisa (Fibonacci, Liber Abaci, 1202).
3. **Renaissance and early modern** (c. 1450 – 1700), `early-modern-world`: Bologna (del Ferro and the cubic, c. 1515; Bombelli's complex numbers, 1572); Edinburgh (Napier, logarithms, 1614); Leiden (Descartes, La Géométrie, 1637); Toulouse (Fermat, with Pascal, probability, 1654); Cambridge (Newton, calculus, 1665–1687); Paris (Leibniz, calculus notation, 1675).
4. **18th and 19th centuries** (1700 – 1900), `modern-world`: Königsberg (Euler, the seven bridges, 1736); Göttingen (Gauss, the 17-gon, 1796); Kazan (Lobachevsky, non-Euclidean geometry, 1829); Paris (Galois, groups, 1830–1832); London (Ada Lovelace, the Analytical Engine notes, 1843); Halle (Cantor, sizes of infinity, 1874).
5. **20th century** (1900 – 2000), `modern-world`: Madras (Ramanujan, 1913 letter to Hardy); Vienna (Gödel, incompleteness, 1931); Moscow (Kolmogorov, axioms of probability, 1933); Cambridge (Turing, computable numbers, 1936); Tokyo (Taniyama and Shimura, the modularity conjecture, 1955–57); Princeton (Wiles, Fermat's Last Theorem, 1994).

Any location whose fact check fails is replaced or corrected in Phase 2, never kept on a guess.

## Phase 1

Write `docs/content/eras.md` (new).

- Header: purpose, how the file is used (#11 level files, #13 cards), the base map vocabulary, the field order.
- One `## Era N: <name>` section per era with Period and Base map bullets, then one `### <Location>` subsection per location with bullets in this order: Coordinates (decimal degrees, 2 places, the city or site), Breakthrough, People, Date (approximate, with "c." where needed), Sources (1-2 links), Note (only for an attribution caveat).
- Sources: MacTutor History of Mathematics (St Andrews) first, then Encyclopaedia Britannica or a museum/library page for the artefact.
- Verification: `npm run verify` through the gate runner (`pre-PR gate` row); the file is not built, so this proves nothing broke.
- Commit.

## Phase 2

Fact check every location against its listed sources.

- For each location, fetch its sources and confirm: date, people, place, and the attribution wording. Record each result in `context.md` → `## Story Evidence` as `<location>: confirmed | corrected (<what>) | replaced (<why>)`.
- Fix the file where a source disagrees; add a Note where historians disagree (e.g. Plimpton 322 provenance, Newton at Woolsthorpe).
- Run the structure check from `## Gates & tests` (with its red-on break) and paste its output into `## Story Evidence`.
- Update storyline.md decision 9 to point at `docs/content/eras.md` and run the stale-words grep.
- Verification: `npm run verify` through the gate runner. Commit.

## Gates & tests

- **Tests per story**: Story 1, criterion 1 (every era and location listed with the fields) → manual, run once in Phase 2 as story evidence (testing.md: doc structure is checked once, not with a permanent test): a throwaway structure check, kept outside the repo, that reads eras.md and asserts: exactly five `## Era N:` sections, N = 1..5 in order, named Ancient, Medieval, Renaissance and early modern, 18th and 19th centuries, 20th century; each era has a Period and a Base map bullet, the base map one of the four ids; each era has 3 to 6 `### ` locations; each location has Coordinates with both a latitude and a longitude in decimal degrees (lat in [-90, 90], long in [-180, 180]), non-empty Breakthrough, People and Date, and Sources with 1 or 2 links. Its output is pasted into `## Story Evidence`; red on: deleting one location's longitude and one era's Base map (expected two failures), then restored. Criterion 2 (facts checked against sources) → manual: the Phase 2 per-location check log in `## Story Evidence`.
- **Test budget**:
  - Reused guards: none (no code touched; `src/App.test.tsx` runs unchanged in verify).
  - Removed tests: none.
  - Net new tests: 0 for Story 1 — No new tests: docs only, nothing executable changes.
- **Gates expected**: `npm run check`, `npm test`, `npm run build` via `npm run verify` (pre-PR gate). Required CI checks: none.
- **Quality-ratchet risks**: none (no code).
- **Docs to update**: storyline.md decision 9 gains a pointer to `docs/content/eras.md`. No ADR: no architecture decision.

## Story evidence

Story 1: the finished file itself plus the per-location check log (Phase 2), both linked in the PR body. No running system involved: the game doesn't read this file. Recipe (npm run dev) not needed.

## Live-run prerequisites

- Web access to fetch sources — ok: `gh` and web fetch reachable in P1.

## Measured queries

N/A: no queries.

## Risk paths

none (profile lists none).

## Edge cases

- A source that disagrees with another: keep the better-attested value and add a Note naming the disagreement.
- An attribution historians dispute (Pythagoras-style): avoid, or state the dispute in Note. No location ships on a guess.
- A place in two eras (Paris, Cambridge): allowed across eras, never twice in one era.
- Error, empty, permission, pagination, versions, concurrency: N/A, a static doc.

## Decisions

**product**
- Are the 18th and 19th centuries one era or two? → One; five eras. decided by: user
- Stories for #12 → Story 1 added to the issue. decided by: user
- Size S, docs only → confirmed. decided by: user
- Base map vocabulary → four ids: ancient-world, medieval-world, early-modern-world, modern-world; the 18th-19th and 20th century eras share modern-world. Fewest map assets for #6; easy to split later. decided by: default
- Which sources count as reliable → MacTutor first, then Britannica or a museum/library page for an artefact. decided by: default
- Coordinates → decimal degrees, 2 places, the city or site where the work was done (or the artefact found). decided by: default
- The location list per era (the "Era and location list" section of this plan). decided by: default, shown at plan approval

**architecture**
- none

**technical**
- Layout of each location in eras.md: per-location subsections with a fixed bullet list, or one table per era? → Per-location subsections (## Era, ### Location, fixed bullets: Coordinates, Breakthrough, People, Date, Sources, Note). Keeps each caveat and source next to its fact and diffs cleanly. second reviewer: external
