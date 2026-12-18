# Issue #12 context

## Decisions

- Issue #12 had no user stories: add them now or proceed story-less? → Add stories now; added "Story 1: The content author picks each level's locations from a checked list" with both criteria mapped. decided by: user (2026-12-18)
- Are the 18th and 19th centuries one era or two? → One era: five eras total (Ancient, Medieval, Renaissance & early modern, 18th-19th centuries, 20th century). Matches the issue's wording. decided by: user (2026-12-18)
- Layout of each location in eras.md: per-location subsections with a fixed bullet list, or one table per era? → Per-location subsections (## Era, ### Location, fixed bullets: Coordinates, Breakthrough, People, Date, Sources, Note). Keeps each caveat and source next to its fact and diffs cleanly. second reviewer: external
- Base map vocabulary → ancient-world, medieval-world, early-modern-world, modern-world (18th-19th and 20th share modern-world). decided by: default
- Reliable sources → MacTutor first, then Britannica or a museum/library page for an artefact. decided by: default
- Coordinates → decimal degrees, 2 places, the city or site of the work. decided by: default
- Location list per era → as in plan.md "Era and location list". decided by: default (shown at plan approval)
- Approve the plan for #12 (eras.md, five eras, assumed defaults as listed)? → Approved. decided by: user (2026-12-18)
- Phase 1 built inline, not by a build subagent: it is content authoring, not code, and Phase 2's per-source fact check is the guard. decided by: default
- Fact check changed plan-listed dates: Königsberg 1736 → 1735 (published 1741); Thebes c. 1550 → c. 1650 BCE; Newton's Cambridge entry dated 1687 (Principia); Zu Chongzhi c. 480 → late 5th century. Sources over the plan. decided by: default
- Kept mirror site: storyline.md:91 — the docs/content hit is the pointer to eras.md this PR adds, not a second copy of the content
- Further reviews (code review round 2, post-PR review): skip them and move fast. decided by: user (2026-12-18)
- Gate 3, open the PR, and merge it? → Open and merge ("merge the PR"). decided by: user (2026-12-18)
- Requirements and size S (docs only, docs/content/eras.md; cards and questions stay in #13) confirmed? → Confirmed, size S. decided by: user (2026-12-18)

## Gates

Nothing-left check: NOTHING_MERGED
Story pre-flight: pass — no stories at first (none); user chose add stories now; Story 1 added to the issue body, re-run printed RESULT pass
Gate B: GATE_B_NOT_VERIFIED (no marker)
Gate 1: asked and answered (user, 2026-12-18)
Simplify: by hand on docs/content/eras.md, storyline.md (git diff origin/main...HEAD; markdown only, no code to dedupe): nothing to change; stale words 1/0
  mirror: 1 hits: git grep -n -F 'docs/content' -- . ':!docs/dev'
  stale: 0 hits: git grep -n -F 'the eras list is #12' -- . ':!docs/dev'
  PLAN_GREPS 2 greps; mirror 1 hits; stale 0 hits
  check: npm run check → exit 0, gate-pass: passed in 1s, recorded for tree a08cbc9984720b2a28788db86313f388aff3e775 at 26fd4b828187afef6c3377fb52941c7330aac1cd: npm run check
  test: npm test → exit 0, Tests  1 passed (1), gate-pass: passed in 2s, recorded for tree a08cbc9984720b2a28788db86313f388aff3e775 at 26fd4b828187afef6c3377fb52941c7330aac1cd: npm test
Build: done 2026-12-18T20:52:04.810Z 4030494d2c91903b9351c219a592471d0592eb82 (pre-PR gate: gate-pass: passed in 2s, recorded for tree 37cef46002ebd99f15cc4f3460c5e27743d5c1a6 at 4030494d2c91903b9351c219a592471d0592eb82: npm run verify)
Tracker: none (no Jira line; GitHub issues only)
Existing commits: none

## Plan Review

Plan approval: approved (user, 2026-12-18); plan.md frozen at 4867d21a2be8; assumed defaults accepted unchanged

Round: 1/1
Reviewer: external (codex hg)
Reviewed plan: c2a07039cd00
Reviewed head: 83fb26b104827e669b622dd0d95ffa4b91a724a1
MATERIAL_FINDINGS: true
1. [high] manual check covers location fields only (era count/order, period, base map, 3-6 count missed) → fixed in plan.md (Gates & tests: scripted one-off structure check over eras and locations)
2. [high] check verifies presence, not content (lat and long, 1-2 sources) → fixed in plan.md (same check asserts lat/long ranges and 1-2 source links; red-on break recorded)
Converged: no (cap 1 reached; both findings fixed in the plan after the round, not re-reviewed)

## Code Review

Round: 1/2
Reviewer: external (codex hg)
Reviewed head: 0bdf055366a8d125d03c17c0a9a4545b7806c9a0
MATERIAL_FINDINGS: true
1. [high] Fermat statement allows zero (0³+1³=1³) → fixed: "positive whole numbers"
2. [high] Fibonacci "brought numerals to Europe" overstated → fixed: "made widely known in Europe"
3. [high] Brahmagupta "earliest surviving rules" ignores the Nine Chapters' signed arithmetic → fixed: priority claim dropped; zero as a number with rules
4. [major] Gödel statement omits effectively listable axioms → fixed
5. [major] Ramanujan entry names no result → fixed from MacTutor (divergent series, Bernoulli numbers 1911 paper, continued fractions, 1913 letter)
Converged: no (user stopped further review rounds, 2026-12-18)

## Post-PR Review

## In-flight Re-check

## CI Green Gate

## Test Evidence

Story 1 — No new tests: docs only, nothing executable changes (plan Gates & tests). Criterion 1 is guarded by the one-off structure check and criterion 2 by the fact-check log, both under ## Story Evidence. Existing suite (src/App.test.tsx) runs unchanged in verify.

## Story Evidence

Story 1 — structure check: `node /tmp/claude-eras-check/check.js docs/content/eras.md` (throwaway script outside the repo, per plan Gates & tests) — caller: the file itself, read as the content author reads it — observed: `PASS: 5 eras in order, 29 locations, all fields present`. red on: deleting Syracuse's longitude and era 2's Base map → `FAIL / Syracuse: bad Coordinates / era 2: bad or missing Base map` (exit 1); restored (the break was made in a copy, /tmp/claude-eras-check/broken.md).

Story 1 — fact check: five read-only agents (one per era) fetched every listed source and checked date, people, place, wording and coordinates; one more agent found sources for claims the first sources didn't state — caller: each source URL over the web — observed, per location:
- Babylon: corrected (√2 to about five decimal places, not six; Sumerian roots of base 60; unsourced Larsa provenance note removed)
- Thebes: corrected (87 problems, not 84; c. 1650 BCE per MacTutor; π ≈ 3.16 per MacTutor Egyptian papyri; British Museum page failed HTTP 403, replaced by two MacTutor pages)
- Alexandria: corrected (added MacTutor Prime numbers as the source for the infinitely-many-primes proof)
- Syracuse: confirmed
- Kusumapura: corrected ("place-value approach" overstated → "alphabetic notation for numbers")
- Jiankang: corrected (date → late 5th century; "record for 900 years" removed, not in source; son's name per source, Zu Geng; note says Jiankang is his birthplace)
- Bhillamala: corrected ("first" → "earliest surviving")
- Baghdad: corrected (date tied to al-Mamun's reign from 813)
- Maragheh: corrected (sine rule for plane, not spherical, triangles; observatory construction began 1259 under al-Tusi)
- Sangamagrama: corrected (series for sine, cosine, arctangent; π to 11 places; "more than 200 years"; "founder of the Kerala school" removed; Irinjalakuda marked as a traditional, disputed identification)
- Pisa: confirmed
- Bologna: corrected (date → early 16th century; "general solution" → "first formula"; Bombelli wrote the Algebra in Val di Chiana and Rome)
- Edinburgh: corrected (wording per the source's preface quote)
- Leiden: corrected (unsourced Fermat note removed)
- Toulouse: corrected ("founded" → "laid the foundations of"; "Pascal from Paris" removed, not in source)
- Cambridge (Newton): corrected (pin rests on the Principia, 1687; the 1665–66 calculus was done at home in Lincolnshire)
- Paris (Leibniz): corrected (∫ manuscript 21 November 1675 per MacTutor, not 29 October)
- Königsberg: corrected (Britannica failed to load, replaced by the Euler Archive; date → 1735, published 1741; "start of graph theory" → "often cited as the earliest paper in graph theory")
- Göttingen: corrected (added MacTutor 30 March page for 1796; "first new construction" → "most important advance since the Greeks")
- Kazan: corrected ("consistent" removed; Bolyai's 1832 date removed, not in source)
- Paris (Galois): corrected ("founding" → "laid the foundations of"; "groups of permutations" removed, not in source)
- London: confirmed
- Halle: corrected (unsourced 1891 note removed)
- Madras: corrected ("pages of new formulas" → "a long list of theorems")
- Vienna: confirmed
- Moscow: corrected (unsourced Berlin note removed)
- Cambridge (Turing): corrected (date → 1936, in print 1936–37)
- Tokyo: corrected (Taniyama posed the problems in 1955, Shimura refined later; "over the rational numbers")
- Princeton: corrected ("358 years" → "more than 350 years")
No location was replaced. Coordinates: all 29 confirmed within 0.1° by the checkers.

## Docs Impact

- docs/content/eras.md — added (the deliverable)
- storyline.md decision 9 — updated: points at docs/content/eras.md and says five eras (rule 8: decision row kept current)
- AGENTS.md, CLAUDE.md, README.md — N/A: nothing in them describes content
- ADR — N/A: no architecture decision

## Size

Estimate: S. Docs only (docs/content/eras.md), 0 production lines, 1 file.
Measured (pr-size.sh main, source: numstat): 0 prod lines, 0 prod files → S. Docs: docs/content/eras.md +286, storyline.md +1/-1; state folder not budgeted.

## Worktrees

- /Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-12-eras-locations · docs/issue-12-eras-locations · PR #? (own, created)

## Implementation Summary

### What changed and why

- docs/content/eras.md (new): five eras in play order, 29 locations, each with coordinates, breakthrough, people, date, 1-2 sources and a caveat note where needed (Phase 1, 4552bef; corrected in Phase 2 after the per-source fact check)
- storyline.md: decision 9 points at the new file (Phase 2)
- docs/dev/active/issue-12/: the run's state folder

### Review findings accepted as-is

### Unresolved / deferred findings
