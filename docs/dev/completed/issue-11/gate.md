# Gate 1 — issue #11 (Load every level file automatically)

Issue: /Users/francis/world-maths/.claude/worktrees/issue-11-load-levels/docs/dev/active/issue-11/issue.md
Size estimate: S

Findings at intake:
- The issue declares no user stories (spec-sections.sh: none).
- The app does not render levels yet (src/App.tsx never imports `levels`; the map and card are #2 and #3), so "shows a new level in the game" can only be shown through the loader's output today.
- The validator (src/engine/validate.ts) enforces neither 10 questions per location nor a hint per question; the placeholder level has 1 question and no hint, and V0/V1 levels are placeholders by design.
- No base-map registry exists yet; the placeholder level uses map id `modern-world`.
