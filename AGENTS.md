# AGENTS.md

Instructions for AI coding agents (and humans) working in this repository.

## Read first

**[storyline.md](./storyline.md)** describes the game, the build priorities, the
milestones and the decisions made so far. Read it before starting any issue. If
an issue conflicts with storyline.md, flag it instead of guessing.

## Summary

World Maths is a web game for exploring the history of mathematics on a world map.
Each level is an era; each geography in a level has a history card and an exercise;
two tries to answer; complete every geography to unlock the next era.

## Stack and commands

Vite + React + TypeScript, Vitest with jsdom and Testing Library, oxlint. No
backend: content ships in the bundle and progress lives in localStorage.

```sh
npm install        # once per checkout or worktree
npm run dev        # http://localhost:5173
npm run check      # typecheck + lint, after every change
npm test           # unit and component tests
npm run verify     # check + test + build; the gate before every push
```

## Layout

- `src/engine/`: the game engine. Map, cards, exercises, answer checking,
  progression, persistence. Knows nothing about any specific era or place.
- `src/content/levels/`: one JSON file per level, validated against the
  engine's content types. Eras, locations, history text, questions, hints and
  answers live here and only here.

## Rules for working in this repo

1. **Ship the demo fast.** Prefer the simplest thing that works. Shortcuts and
   coupling are fine when they speed up the build; note them in the PR.
2. **Keep engine and content apart.** Engine code never names a specific era, place,
   person or question. All of that lives in `src/content/`.
3. **One issue, one worktree, one PR.** Work from a GitHub issue, on its own branch in
   its own git worktree. Reference the issue number in the branch name and PR.
4. **Stay in scope.** Build what the issue asks. Put anything else you notice in a new
   issue rather than the current PR.
5. **One version at a time.** Build V0, then V1, then V2 (storyline.md, Versions).
   Don't pull a later version's features into an earlier issue. The content track
   can run alongside V2.
6. **Test the loop, not the framework.** Cover answer checking, the two-tries rule
   and progression with tests. Don't test React or Vite themselves.
7. **Check the facts.** History cards and answers must be correct. When unsure of a
   date or attribution, say so in the PR rather than guess.
8. **Record decisions.** When a decision in storyline.md changes, update its row in
   the same PR.
