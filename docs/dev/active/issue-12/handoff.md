# Handoff → REVIEW   (from P3, 2026-12-18T20:52:04.832Z, HEAD see Target)
## Target
Worktree: /Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-12-eras-locations
Head: 0bdf055366a8d125d03c17c0a9a4545b7806c9a0
Base: main
Pending tasks: none
## Read first
Intent: issue #12 adds docs/content/eras.md, the research list the content track builds levels and cards from: five eras in play order, 29 locations, each with coordinates, breakthrough, people, date, 1-2 sources and a caveat note where needed. Docs only; no code changes.
/Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-12-eras-locations/docs/content/eras.md — the deliverable
/Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-12-eras-locations/storyline.md — decision 9 row only
/Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-12-eras-locations/docs/dev/active/issue-12/context.md ## Story Evidence — the per-location fact-check log
## Settled
Five eras; Story 1; size S; layout per location with fixed bullets; base map ids, source policy (MacTutor first), coordinates to 2 places; location list; Irinjalakuda kept as a disputed traditional identification with a note; plan approved (all in context.md ## Decisions)
## Done and verified
Structure check PASS (5 eras, 29 locations, all fields), red on a broken copy
Fact check: every source fetched; 24 locations corrected, 5 confirmed, 0 replaced
check: gate-pass: passed in 1s, recorded for tree a08cbc9984720b2a28788db86313f388aff3e775 at 26fd4b828187afef6c3377fb52941c7330aac1cd: npm run check
test: gate-pass: passed in 2s, recorded for tree a08cbc9984720b2a28788db86313f388aff3e775 at 26fd4b828187afef6c3377fb52941c7330aac1cd: npm test
pre-PR gate: gate-pass: passed in 2s, recorded for tree 37cef46002ebd99f15cc4f3460c5e27743d5c1a6 at 4030494d2c91903b9351c219a592471d0592eb82: npm run verify
## Open
Look hardest at factual accuracy: dates, people, places and attributions in eras.md against general knowledge (REVIEW.md failure 4), and at any claim stronger than its source.
## Do not
Flag the absence of tests (docs only, planned). Flag markdown wording style (REVIEW.md Skip). Re-raise the era count, the base map vocabulary or the location list (settled).
## Size
S: 0 prod lines, 0 prod files (docs +287/-1)
## Evidence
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
