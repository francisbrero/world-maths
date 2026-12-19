# Issue #49 context

## Decisions

- Worktree: accepted the session's worktree, branch feat/issue-49-key-facts from origin/main (no EnterWorktree, per the launch brief). decided by: user brief
- Every fact restates a claim the card already makes; no new claims. decided by: default (issue: "matches its card and sources")
- Syracuse uses the issue's example sentence as written. decided by: issue
- Edinburgh uses Laplace's "doubled the life of the astronomer" (in the card, and checked on MacTutor: Napier). decided by: default (most memorable line on the card)
- Toulouse leaves out "five letters": the card says it, but MacTutor's Fermat page (the cited source) does not give the count. decided by: default
- Vienna uses the card's own framing ("ended the long hope of capturing all of mathematics in one complete set of axioms") rather than a compressed statement of the theorem, which needs the "listed mechanically" condition to be right and read badly as a pull quote. decided by: default
- Tokyo credits Taniyama's 1955 problems, not Shimura alone (eras.md note). decided by: eras.md
- Princeton says "more than 350 years", as the card does, which holds for both dates of Fermat's note (c. 1630 and c. 1637). decided by: eras.md note
- No test that every card has a key fact: docs/content.md keeps the field optional. decided by: default

PR: https://github.com/francisbrero/world-maths/pull/55

## Gates

Gate 1: not asked (background session); requirements taken as written, size S
Gate 3: not asked (background session); PR opened per the launch brief
Blockers: #46 merged (PR #54). Base: main
Tracker: GitHub only, no Jira

## Plan Review

Plan review: skipped. Background session, change under 200 lines; CLAUDE.md keeps plans short.

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
MATERIAL_FINDINGS: true
- [high] Halle said Cantor "proved" the result in 1874; the card says proved by December 1873, published 1874 → fixed: "In 1874 Cantor published his proof that…"
- Checked and passed: all 29 locations have a keyFact (longest 145); the other 28 make no claim beyond their card and eras.md; Tokyo and Princeton respect the eras.md notes; no engine change; npm run verify exits 0.
Converged at: one-word wording fix, no second round

## CI Green Gate

No CI in this repo (profile: none). The local pre-PR gate (npm run verify) is the gate, per CLAUDE.md.

## Test Evidence

- npm run verify: pass, 192 tests (check, tests, build).
- validate.ts rejects a key fact over 160 characters; the longest here is 145.

## Story Evidence

- npx vite --port 5249, playwright-core driving local Chrome headless at 1280x800 and 390x844 (phone as a touch device). One card per era opened from its pin: Syracuse, Baghdad, Edinburgh, London, Cambridge (Turing) on a laptop, Vienna on a phone. For each, the script checked that the story step reads P, BLOCKQUOTE, P, P and that the blockquote text equals the level file's keyFact. evidence/*.png

## Docs Impact

- docs/content.md, storyline.md: N/A (the field and its rules were documented in #46; no decision changes).

## Size

Measured: S, 29 lines added to 5 content files (plus the comma on each history array). source: numstat
