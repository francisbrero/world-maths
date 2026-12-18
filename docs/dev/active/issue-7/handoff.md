# Handoff → REVIEW   (from P3, 2026-12-18T23:02Z, HEAD 4b765c7)
## Target
Worktree: /Users/francis/world-maths/.claude/worktrees/agent-a10ee4c983f037b87
Head: 4b765c73d272cb57d00fcba285536f1d3bc7a2fd
Base: main
Pending tasks: none
## Read first
Intent: a horizontal Timeline (src/engine/Timeline.tsx) above the map with one stop per level (title, period). Unlocked levels (complete + in progress) can be picked and switch the map via moveToLevel; locked ones are disabled. Current (on-screen) level highlighted and centred; vertical mouse wheel scrolls the strip sideways while it can move.
/Users/francis/world-maths/.claude/worktrees/agent-a10ee4c983f037b87/docs/dev/active/issue-7/plan.md — ## Decisions (assumed defaults)
/Users/francis/world-maths/.claude/worktrees/agent-a10ee4c983f037b87/docs/dev/active/issue-7/issue.md — the issue (Closes #7)
Files: src/engine/Timeline.tsx, src/engine/Timeline.css, src/engine/Timeline.test.tsx, src/App.tsx, src/App.test.tsx
## Settled
All of context.md ## Decisions (defaults: placement, current = on-screen level, locked look, persistence through progress.levelId)
## Done and verified
Build commit 4b765c73d272cb57d00fcba285536f1d3bc7a2fd; npm run verify passed on it (check, 65/65 tests, build); state-folder commit follows
## Open
Look hardest at the wheel handler (passive listener, ends of the strip) and that App's goTo cannot move to a locked level
## Do not
Flag the missing base map per level or animated travel (#6); flag Gate 1 not asked (background session)
## Size
M — 225 prod lines, 3 prod files (CSS 128)
## Evidence
See /Users/francis/world-maths/.claude/worktrees/agent-a10ee4c983f037b87/docs/dev/active/issue-7/context.md ## Test Evidence, ## Story Evidence, ## Docs Impact
