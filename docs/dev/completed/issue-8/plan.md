# Plan — issue #8 Deploy the demo to Vercel

## Summary
Link francisbrero/world-maths to a Vercel project in the user's personal scope (`francisbreros-projects`), with production deploys from `main` and preview deploys on PRs, using Vite's defaults. Put the production URL in README.md.

## Scope check
Static SPA at `/`, no router, no fetch, no env vars (git grep for fetch/import.meta.env/location/history in src: none). Vite defaults (`npm run build` → `dist/`) are what Vercel's Vite preset detects, so no `vercel.json`. Engine/content split untouched.

## Stories
- Story 1: a player opens the production URL and plays the V0 loop.
- Story 2: a reviewer opens a PR's preview URL.

## Reuse scan
- `package.json` `build` script → reuse as Vercel's build command (preset default).
- `vite.config.ts` → no change (base `/` is right for a root deploy).

## Smallest change
No vercel.json, no custom domain, no analytics, no CI, no env vars, no SPA rewrites (single route).

## Mirror sites
none — `git grep -n -i vercel -- . ':!docs/dev'` finds only storyline.md's decision row, which stays true.

## Stale words
none — nothing renamed or removed.

## Size estimate
Phase 1: 0 prod lines (Vercel setup, no repo files except `.gitignore` +2 if `vercel link` adds `.vercel`). Phase 2: README +4 lines (doc). Total prod ≈ 2 lines, 1 file → S.

## Phase 1
Vercel project and Git link (ops, from the clean worktree at origin/main).
1. `vercel link --yes --scope francisbreros-projects --project world-maths` (creates the project with the Vite preset; adds `.vercel` to .gitignore).
2. `vercel git connect https://github.com/francisbrero/world-maths --yes` so pushes to `main` deploy production and PR branches get previews. If Vercel's GitHub app lacks access to the repo, the command fails: the user grants it in the browser, then retry.
3. Production deploy of current main: `vercel deploy --prod --yes` from the clean tree (HEAD = origin/main). Record the production alias (expect `world-maths*.vercel.app`).
4. Verify: `curl -sf` on the alias returns the HTML with `<title>World Maths</title>` and the referenced JS asset returns 200.
5. Commit the `.gitignore` change.

## Phase 2
README production URL.
- Add a "Play it" line with the production URL near the top of README.md. Commit.
- Verify: `npm run check`.

## Gates & tests
- **Tests per story:** Story 1 — no unit test (config only); the V0 loop's existing tests cover the loop; evidence is the live production URL played in a browser. Story 2 — evidence is the Vercel preview URL on this PR.
- **Test budget**
  - Reused guards: the existing V0 loop tests in `src/engine/*.test.tsx` (run by `npm test`).
  - Removed tests: none
  - Net new tests: 0 per story — No new tests: deploy config and a README line only.
- **Gates expected:** `npm run check`, `npm test`, pre-PR gate `npm run verify`; required CI checks: none.
- **Quality-ratchet risks:** none.
- **Docs to update:** README.md (production URL). storyline.md decision 1 already says Vercel: N/A.

## Story evidence
- Story 1 (P3, Phase 1): curl the production alias (HTML + JS asset 200), then load it in a browser and complete one location of the V0 loop (map → pin → card → answer → result); record what was clicked.
- Story 2 (P5, after the PR opens): the Vercel bot/deployment status on the PR shows a preview URL; curl it for 200.

## Live-run prerequisites
- Vercel login — ok: `vercel whoami` → francis-brero; scope `francisbreros-projects` listed.
- Vercel GitHub app access to francisbrero/world-maths — unknown until `vercel git connect`; if missing, the user grants it in the browser (one click), no code change.
- Dev/server: none (deploy is remote).

## Measured queries
N/A: no queries.

## Risk paths
none (profile risk paths: none).

## Edge cases
- Error: build fails on Vercel → read `vercel inspect --logs`; the same `npm run build` passes locally in verify.
- Node version: Vercel default Node (22/24) vs local; TS 7 + Vite 8 need Node ≥ 20 — set the project's Node version only if the build fails.
- Preview access: personal-scope previews have Vercel Authentication on by default (viewer must be logged in to Vercel). Acceptable for reviewers; production stays public.
- Empty/permission/pagination/concurrency: N/A, static site.

## Decisions
- **product:** host on the personal Vercel scope (decided by: user, Gate 1).
- **product:** preview deploys keep Vercel's default deployment protection (decided by: default).
- **technical:** no vercel.json, rely on the Vite preset (second reviewer: in-model (claude-opus-5-5, plan under 200 lines: review loop skipped per CLAUDE.md)).
- **technical:** first production deploy via `vercel deploy --prod` from a clean origin/main tree; later ones via the Git integration (second reviewer: in-model (claude-opus-5-5, same reason)).
