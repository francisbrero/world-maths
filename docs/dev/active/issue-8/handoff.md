# Handoff → REVIEW   (from P3, 2026-12-18T22:27:42.626Z, HEAD 8e7a767 + this handoff commit)
## Target
Worktree: /Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-8-vercel-deploy
Head: the commit that adds this handoff (parent 8e7a7675c95e33bc156a86a9306e0f6c0e1e5873)
Base: main
Pending tasks: none
## Read first
Intent: deploy the demo on Vercel (personal scope). Repo diff is tiny: `.gitignore` (+.vercel, written by `vercel link`) and README.md (production URL). The real work is outside the repo: Vercel project francisbreros-projects/world-maths, Git-connected, prod deploy live at https://world-maths-three.vercel.app.
- /Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-8-vercel-deploy/.gitignore, /Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-8-vercel-deploy/README.md
- /Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-8-vercel-deploy/docs/dev/active/issue-8/context.md ## Story Evidence
## Settled
- Personal Vercel scope; no vercel.json (Vite preset detected: output dist); plan approved (context.md ## Decisions)
## Done and verified
- Phases 1-2: a246acf (.gitignore), 147cccb (README)
- gate-pass: passed in 0s, recorded for tree 66882e02da0342a71fba18312b5c1d3762af3a50 at d86a895d5984a38006730491409dfe6981d2aab7: npm run check
- gate-pass: passed in 3s, recorded for tree 66882e02da0342a71fba18312b5c1d3762af3a50 at d86a895d5984a38006730491409dfe6981d2aab7: npm test
- gate-pass: passed in 3s, recorded for tree 77f906b5ff4f54f9e9f3ce9d90229ef68b442b59 at 8e7a7675c95e33bc156a86a9306e0f6c0e1e5873: npm run verify
- Story 1 live on production (curl + headless Chrome play-through), see Evidence
## Open
- Story 2 (PR preview URL) can only be shown after the PR opens (P5)
- Look hardest at: README claim "each pull request gets a preview URL" holds only once Story 2 is shown
## Do not
- Don't flag the missing vercel.json (decided); don't flag the reload reset (persistence is V1, storyline decision 3)
## Size
S — prod 1 line, 1 file (numstat)
## Evidence
### Test Evidence
- No new tests: deploy config (.gitignore) and a README line only. Reused guards: the existing V0 loop tests in src/engine/*.test.tsx, run by `npm test`.
### Story Evidence
- Story 1 — `vercel deploy --prod --yes` from the clean tree at origin/main d43687a → deployment dpl_95AHYNp5YLs9xaNYNrrC1MV5igYn READY, aliased https://world-maths-three.vercel.app — caller: the production URL in a browser — observed: `curl` HTML 200 with <title>World Maths</title>, /assets/index-CqXlkcJv.js 200 (354809 B); headless Chrome (CDP script /tmp/hg-issue8-scripts/cdp-play.mjs) on the production URL: pins ["Alexandria"]; clicked the pin → card dialog with history and question; picked "2" → "Not quite, try again."; picked "3" → "Correct!", stamp "✓ ACCOMPLISHED"; closed → pin "Alexandria (done)", banner "Level complete! You finished Placeholder level." Screenshots /tmp/hg-issue8-evidence/prod-{home,card,answered,after-close}.png. Reload resets progress: expected, persistence is V1 (storyline.md decision 3).
- Story 2 — pending: shown in P5 on this PR's Vercel preview deployment (Git integration connected: `vercel git connect` → "Connected").
### Docs Impact
- README.md — updated (production URL, deploy behaviour)
- storyline.md — N/A: decision 1 already says "deployed on Vercel"
