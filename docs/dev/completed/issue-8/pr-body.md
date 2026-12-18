## Summary

Closes #8. **Complete for this slice:** the demo is live at **https://world-maths-three.vercel.app**. A Vercel project `world-maths` in the personal scope (`francisbreros-projects`) is connected to this repo: pushes to `main` deploy production and each PR gets a preview deployment. Vite's defaults (`npm run build`, output `dist/`) were detected with no `vercel.json`.

- `README.md`: the production URL and one line on how deploys work.
- `.gitignore`: `.vercel`, the local link folder `vercel link` writes.

The Vercel setup itself lives outside the repo: the project, its Git connection and the first production deploy (from `main` at d43687a, via `vercel deploy --prod`).

**Review decisions:** assumed default (change any): preview deployments keep Vercel's default deployment protection, so viewers must be logged in to Vercel; production is public.

**Follow-up:** none needed. Progress resets on reload in production, as planned: saving progress is V1 (storyline.md decision 3).

## Stories

- **Story 1: Play the demo from the production URL.** A player opens the production URL and plays the V0 loop.
- **Story 2: Preview a PR.** A reviewer opens a PR's preview URL to try the change before it merges.

Size: S (1 prod line in 1 file; README +5).

## Evidence

- **Story 1, live on production** -> pass -> `curl` returns the page (200, `<title>World Maths</title>`) and its JS bundle (200). In headless Chrome on https://world-maths-three.vercel.app: click Alexandria, pick 2 ("Not quite, try again."), pick 3 ("Correct!", ✓ ACCOMPLISHED), Close (pin marked done, "Level complete! You finished Placeholder level.").
- **Story 2, preview on this PR** -> pass -> Vercel's bot commented a [Preview](https://world-maths-git-chore-issue-8-ver-e261f3-francisbreros-projects.vercel.app) link on this PR and the commit status reads "Vercel: success" (deployment Ready). It asks for a Vercel login (unauthenticated requests get a 302), which is the deployment-protection default above.
- **`npm run verify`** -> pass (check, 38 tests, build) on 3d6d618; the push hook ran it again on the pushed tree.
- No new tests: deploy config and a README line only. No CI yet.

| Card | Answered | Back on the map |
|---|---|---|
| ![card](https://github.com/francisbrero/world-maths/raw/f1ba32996e4110b9531ba914a7073a4394e1e44b/docs/dev/active/issue-8/evidence/prod-card.png) | ![answered](https://github.com/francisbrero/world-maths/raw/f1ba32996e4110b9531ba914a7073a4394e1e44b/docs/dev/active/issue-8/evidence/prod-answered.png) | ![map](https://github.com/francisbrero/world-maths/raw/f1ba32996e4110b9531ba914a7073a4394e1e44b/docs/dev/active/issue-8/evidence/prod-after-close.png) |

## Rollback

Revert the merge commit to drop the README line. To take the demo offline, delete or pause the `world-maths` project in the Vercel dashboard (francisbreros-projects); disconnecting its Git repo stops new deploys.

<!-- harness-review: head=ef54606d18936c4cb806d04930649f8f34c3b5af reviewer=external codex=hg -->

