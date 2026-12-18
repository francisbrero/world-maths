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
- Requirements and size S (docs only, docs/content/eras.md; cards and questions stay in #13) confirmed? → Confirmed, size S. decided by: user (2026-12-18)

## Gates

Nothing-left check: NOTHING_MERGED
Story pre-flight: pass — no stories at first (none); user chose add stories now; Story 1 added to the issue body, re-run printed RESULT pass
Gate B: GATE_B_NOT_VERIFIED (no marker)
Gate 1: asked and answered (user, 2026-12-18)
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

## Post-PR Review

## In-flight Re-check

## CI Green Gate

## Test Evidence

## Story Evidence

## Docs Impact

## Size

Estimate: S. Docs only (docs/content/eras.md), 0 production lines, 1 file.

## Worktrees

- /Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-12-eras-locations · docs/issue-12-eras-locations · PR #? (own, created)

## Implementation Summary

### What changed and why

### Review findings accepted as-is

### Unresolved / deferred findings
