# Delivery profile

<!--
Read by the hg plugin (/hg:fix-issue, /hg:create-pr, the pre-PR gate hook).
Adapted for a personal repo optimizing for speed: no CI yet, no releases, no
staging. See CLAUDE.md for how the workflow is trimmed here.
-->

## Repo

| Key | Value |
|---|---|
| name | World Maths |
| GitHub repo | francisbrero/world-maths |
| base branch | main |
| dev docs dir | docs/dev/active |
| dev docs archive | docs/dev/completed |
| onboarded with | hg 0.31.1 |

## Commands

| Purpose | Command |
|---|---|
| setup | npm install |
| check | npm run check |
| test | npm test |
| pre-PR gate | npm run verify |
| build | npm run build |

## Testing

| Key | Value |
|---|---|
| architecture rules | none |
| test time budget | 2 |
| golden fixtures | none |

## Required CI checks

<!-- No CI yet. The pre-PR gate (npm run verify) runs locally before every
push and is the only gate until CI is added. -->

| Check | What it runs |
|---|---|
| none | no CI yet; npm run verify runs locally as the pre-PR gate |

## Docs

| Key | Value |
|---|---|
| guidelines | AGENTS.md, CLAUDE.md, REVIEW.md |
| architecture docs | storyline.md, AGENTS.md |
| ignore paths | node_modules/, dist/, package-lock.json |

## Tracker

| Key | Value |
|---|---|
| tracker | GitHub |
| labels | engine, content, harness |

## Risk paths

| Path glob | Approvers |
|---|---|
| none | none |

## Rollback

| Key | Value |
|---|---|
| default | revert the merge commit |

## Environment

| Key | Value |
|---|---|
| recipe | npm install, then npm run dev (http://localhost:5173) |
| staging verify | none |
| staging identity | none |

## Release

| Key | Value |
|---|---|
| release trigger | none |
| staging serving check | none |
| prod serving check | none |
