# Issue #8 context

## Decisions

- Add two stories to the issue from its acceptance criteria (user, 2026-12-18)
- Host on the user's personal Vercel account via `vercel login` + CLI link/deploy; not the HGInsights team (user, 2026-12-18)
- Requirements as written, size S confirmed (user, 2026-12-18)
- Plan approved as written, plan.md frozen (user, 2026-12-18)
- Kept mirror site: storyline.md:83, README.md, .gitignore `vercel` hits — intended (decision row stays true; README and .gitignore are this change)

## Gates

- PR: https://github.com/francisbrero/world-maths/pull/23
- Tracker: GitHub only (no Jira line); nothing to sync

- Build: done 2026-12-18T22:27:42.604Z 8e7a7675c95e33bc156a86a9306e0f6c0e1e5873
  pre-PR gate: gate-pass: passed in 3s, recorded for tree 77f906b5ff4f54f9e9f3ce9d90229ef68b442b59 at 8e7a7675c95e33bc156a86a9306e0f6c0e1e5873: npm run verify

- Simplify: by hand on .gitignore, README.md: nothing to change; stale words 0/0
  mirror: 4 hits: git grep -n -i vercel -- . ':!docs/dev'
  PLAN_GREPS 1 greps; mirror 4 hits; stale 0 hits
  check: npm run check → exit 0, gate-pass: passed in 0s, recorded for tree 66882e02da0342a71fba18312b5c1d3762af3a50 at d86a895d5984a38006730491409dfe6981d2aab7: npm run check
  test: npm test → exit 0, Tests  38 passed (38), gate-pass: passed in 3s, recorded for tree 66882e02da0342a71fba18312b5c1d3762af3a50 at d86a895d5984a38006730491409dfe6981d2aab7: npm test

- Plan approval: approved (user, 2026-12-18)
- Gate 3: open the PR (user, 2026-12-18)

- Nothing-left check: NOTHING_MERGED
- Blockers: READY (after #4)
- Story pre-flight: pass — no stories (resolved) — user chose to add stories; Story 1 (play from production URL) and Story 2 (PR preview URL) added to the issue body; spec-sections RESULT pass
- GATE_B_NOT_VERIFIED (no marker)
- Gate 1: asked and answered (see Decisions)
- Vercel access: CLI token invalid; Vercel MCP sees only team `hginsights` (HGInsights), no world-maths project there

## Plan Review

- Skipped: change under ~200 lines (repo CLAUDE.md: skip the plan review loop). plan-greps: PLAN_GREPS 1 greps; mirror 1 hits; stale 0 hits

## Code Review

- Round: void (REVIEWER: none, target-mismatch: handoff Head was prose; local main stale) — rerun with Head sha and base origin/main
- Round: void (REVIEWER: none, target-mismatch: base spelled origin/main; review-brief.sh prefixes origin/ itself) — rerun with base main
- Round: 1/2 — Reviewer: external (codex hg) — Reviewed head: ef54606d18936c4cb806d04930649f8f34c3b5af — MATERIAL_FINDINGS: false, findings: none
- Converged at: ef54606d18936c4cb806d04930649f8f34c3b5af
- Marker: <!-- harness-review: head=ef54606d18936c4cb806d04930649f8f34c3b5af reviewer=external codex=hg -->

## Post-PR Review

- Round: 1/2 — Reviewer: external (codex hg) — Reviewed head: ec28d1817de01de00577caebc301ce49bef62b47 — prev: ef54606d18936c4cb806d04930649f8f34c3b5af — MATERIAL_FINDINGS: false, findings: none
- Converged at: ec28d1817de01de00577caebc301ce49bef62b47
- Marker: <!-- harness-review: head=ec28d1817de01de00577caebc301ce49bef62b47 reviewer=external codex=hg -->

## Verification

- CHECK: pass — gate-pass: passed in 0s, recorded for tree 2f4c558bb0b3effa723df96a8e0d5f7054a77ad7 at 3d6d618f582df95041d3725f9d4c4f93b344b07d: npm run check
- TEST: pass — Tests 38 passed (38) — gate-pass: passed in 1s, recorded for tree 2f4c558bb0b3effa723df96a8e0d5f7054a77ad7 at 3d6d618f582df95041d3725f9d4c4f93b344b07d: npm test
- PRE_PR: pass — gate-pass: passed in 1s, recorded for tree 2f4c558bb0b3effa723df96a8e0d5f7054a77ad7 at 3d6d618f582df95041d3725f9d4c4f93b344b07d: npm run verify

## In-flight Re-check

## CI Green Gate

- required-checks.sh --wait 23 → "MISSING none / REQUIRED: pending none" (exit 1); optional: Vercel pass, Vercel Preview Comments pass. The profile's only required check is the placeholder `none` (no CI); per repo CLAUDE.md the local pre-PR gate (npm run verify, passed and re-run by the push hook) is the gate. Mergeable: CLEAN.

## Test Evidence

- No new tests: deploy config (.gitignore) and a README line only. Reused guards: the existing V0 loop tests in src/engine/*.test.tsx, run by `npm test`.

## Story Evidence

- Story 1 — `vercel deploy --prod --yes` from the clean tree at origin/main d43687a → deployment dpl_95AHYNp5YLs9xaNYNrrC1MV5igYn READY, aliased https://world-maths-three.vercel.app — caller: the production URL in a browser — observed: `curl` HTML 200 with <title>World Maths</title>, /assets/index-CqXlkcJv.js 200 (354809 B); headless Chrome (CDP script /tmp/hg-issue8-scripts/cdp-play.mjs) on the production URL: pins ["Alexandria"]; clicked the pin → card dialog with history and question; picked "2" → "Not quite, try again."; picked "3" → "Correct!", stamp "✓ ACCOMPLISHED"; closed → pin "Alexandria (done)", banner "Level complete! You finished Placeholder level." Screenshots /tmp/hg-issue8-evidence/prod-{home,card,answered,after-close}.png. Reload resets progress: expected, persistence is V1 (storyline.md decision 3).
- Story 2 — opened PR #23 (push of f1ba329) — caller: GitHub PR → Vercel Git integration — observed: commit status "Vercel success", Vercel bot comment on the PR with Preview https://world-maths-git-chore-issue-8-ver-e261f3-francisbreros-projects.vercel.app; `vercel inspect` → dpl_FdWGjsh16i2bwTH3ipcgcmum7yXy target preview, Ready; unauthenticated curl → HTTP 302 (Vercel deployment protection, the assumed default).

## Docs Impact

- README.md — updated (production URL, deploy behaviour)
- storyline.md — N/A: decision 1 already says "deployed on Vercel"

## Size

- Estimate: S (user-confirmed at Gate 1)
- Measured: S — source: numstat; prod 1 line, 1 file (.gitignore); README.md doc +5; state folder not budgeted
- P4 re-measure: S, unchanged (prod 1 line, 1 file)

## Worktrees

- /Users/francis/Documents/MadKudu/google_game/world-maths/.claude/worktrees/issue-8-vercel-deploy · chore/issue-8-vercel-deploy · PR #23 (own, created)

## Implementation Summary

### What changed and why

- Vercel (no repo file): project francisbreros-projects/world-maths (prj_JyijLL7ESDUh9FhF11mLaaxYdBnO) created by `vercel link`, Vite preset detected (output dist); Git connected to francisbrero/world-maths; first production deploy from origin/main.
- .gitignore — `.vercel` added by `vercel link` (local link folder, holds project/org ids) — a246acf
- README.md — production URL and deploy behaviour — 147cccb

### Review findings accepted as-is

### Unresolved / deferred findings
