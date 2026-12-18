# #8 Deploy the demo to Vercel

Labels: harness

## Context

Decision 1: a static site on Vercel, so the demo can be shared.

## Goal

- A Vercel project linked to this repo: production deploys from `main`, preview deploys on PRs.
- Vite's defaults (`npm run build`, output `dist/`) should need no config.
- The production URL in README.md.

## User Stories

### Story 1: Play the demo from the production URL

As a player, I open the production URL and play the V0 loop, so the demo can be shared.

### Story 2: Preview a PR

As a reviewer, I open a PR's preview URL to try the change before it merges.

## Acceptance criteria

- [ ] **Story 1:** The production URL loads the game and the V0 loop works there.
- [ ] **Story 2:** A PR gets a preview URL.

## Out of scope

Custom domain, analytics, CI.

## Dependencies

Blocked by: #4



## Comments


