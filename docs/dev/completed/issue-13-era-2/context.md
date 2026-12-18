# Issue #13 (Era 2) context

## Decisions
- Era 2 only; PR says "Part of #13" (coordinator brief).
- File 02-medieval.json, id `medieval`, order 2, period "c. 500 to 1450" (coordinator brief; style of 01-ancient.json).
- Map `modern-world`: `medieval-world` is not in src/engine/maps.ts on origin/main at push time (#30 adds it).
- Location names drop the country or region in brackets, as the Ancient level does ("Kusumapura (Pataliputra)"): "Bhillamala (Bhinmal)", "Maragheh", "Sangamagrama".
- State folder is docs/dev/completed/issue-13-era-2, since docs/dev/completed/issue-13 holds the Era 1 run and four Era sessions run at once.
- No test change: levels.test.ts already runs the content-track checks on every level.

## Gates
- PR: https://github.com/francisbrero/world-maths/pull/34
- Branch: feat/issue-13-era-2-medieval, rebased on origin/main after #26 (PR #33) merged.
- npm run verify: pass at b7426c5 (10 files, 106 tests, build ok).
- Engine diff: `git diff --stat origin/main...HEAD -- src/engine` empty.

## Review
- Blind re-solve (independent agent, keys hidden): 50/50 match, no second defensible option. Fixed: "europe" options now "More than 200 years" as MacTutor says; "slow" reworded so no option is loosely true.
- Fact check (independent agent vs the 5 MacTutor pages): 0 wrong facts. Fixed: Brahmagupta's birth year hedged, "later" at Ujjain dropped, "a geometric proof for each form" softened, Madhava's motive for correction terms dropped, Liber Abaci starts the list at the second 1. Kept: c. 820, c. 1260 and "al-Tusi directed it" (from eras.md), Newton (MacTutor's Madhava page names Newton's rediscovery, c. 1676).
- Code review (hg:code-reviewer, external codex): fixed in b7426c5: correction term asked by size (after 5 terms it is subtracted: 0.835 − 0.050 = 0.785), infinite series no longer defined by shrinking terms, θ³/3! sign, divided-by-itself example. Not changed: "Gurjara dynasty" is MacTutor's wording; the spider problem is on MacTutor's Fibonacci page (numbers are ours, the prompt says "Say it climbs…"). Order collision finding stale after the rebase.
