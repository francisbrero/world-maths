## Decisions

- Plan approved, frozen; assumed defaults (1)–(5) accepted unchanged (user, 2026-12-18)
- Add three stories to issue #5 (levels unlock in order; progress survives a reload; reset progress) (user, 2026-12-18)
- Requirements as written and size M confirmed (user, 2026-12-18)
- Technical: one module src/engine/progress.ts (pure model + unlock rule + localStorage load/save/clear), stored shape {levelId, done: {levelId: geographyIds[]}}, completed levels derived, malformed data → empty progress (decision-consult AGREE, external, 2026-12-18)
- Plan review loop skipped if the plan estimate stays under ~200 lines (repo CLAUDE.md, "Keep plans short")
- Branch base: main (issue-base.sh); branch feat/issue-5-two-levels-progress (labels engine, content carry no type; feat chosen).
- Level complete → the banner gains a "Next level" button that moves the game to the next level in `order` (not an instant auto-jump, so the V0 banner and stamp are still seen). decided by: default
- "Locked" is an engine rule (a level is playable only once every earlier level is complete); the UI shows no level picker or locked list in this issue, since the timeline that lets players move between levels is #7. decided by: default
- After the last level is complete, the banner says every level is done and there is no "Next level" button. decided by: default
- Level 2 placeholder: `02-placeholder.json`, id `placeholder-2`, order 2, one location Babylon (lat 32.5364, lon 44.4209), same lorem card and strawberry question, map `modern-world`. decided by: default
- "Reset progress" is a plain button with no confirm dialog; it clears saved progress and returns to the first level. decided by: default

## Gates

- Blockers: READY francisbrero/world-maths#5 after francisbrero/world-maths#4
- Nothing-left check: NOTHING_MERGED francisbrero/world-maths#5
- Existing commits: none
- Story pre-flight: gap (resolved) — the issue declared no stories; three stories added to the issue body (user, 2026-12-18). The two general criteria (Tests…, `npm run verify` passes) moved verbatim to a `## Done when` section; spec-sections.sh now prints RESULT pass
- Tracker: GitHub only, no `Jira:` line; story sync skipped
- Gate B: GATE_B_NOT_VERIFIED (no marker)
- Gate 1: asked — stories: add the three drafted stories now (user, 2026-12-18); requirements and size M confirmed (user, 2026-12-18)

## Plan Review

- Skipped: repo CLAUDE.md "Skip the plan review loop for changes under about 200 lines"; plan estimate ~175 prod lines (M). plan-greps.sh: PLAN_GREPS 3 greps; mirror 6 hits; stale 1 hits.

## Code Review

## Post-PR Review

## In-flight Re-check

## CI Green Gate

## Test Evidence

## Story Evidence

## Docs Impact

## Size

- Estimate (P1): M — about 150–220 prod lines over ~5 files (new engine progress module, App.tsx wiring, App.css, a second level JSON).

## Worktrees

/Users/francis/world-maths/.claude/worktrees/issue-5-two-levels-progress · feat/issue-5-two-levels-progress · (own, created)

## Implementation Summary

### What changed and why

### Review findings accepted as-is

### Unresolved / deferred findings
