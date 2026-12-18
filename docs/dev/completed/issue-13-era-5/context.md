# Issue #13 (Era 5) context

## Decisions

- This run writes Era 5 (20th century) only; PR says "Part of #13" (coordinator brief, 2026-12-19).
- Map `modern-world`, as eras.md assigns; it exists in src/engine/maps.ts.
- Order 5; #26 (PR #33) removed the placeholders, so orders 2–5 are free.
- State folder is issue-13-era-5: completed/issue-13 holds Era 1's record and Eras 2–4 run in parallel.
- Level id `20th-century`, title "20th century", period "1900 to 2000".
- 1729 taxicab story left out (not on the cited page); Taniyama's death stated without circumstances.

## Story Evidence

- Roster: 6/6 names in order, lat/lon exact (Madras 13.08,80.27; Vienna 48.21,16.37; Moscow 55.76,37.62; Cambridge 52.21,0.12; Tokyo 35.68,139.69; Princeton 40.35,-74.66). Notes kept.
- Facts: independent agent vs the 7 cited MacTutor pages: 0 wrong; 3 imprecisions fixed (Carr "short proofs", Wiles 1994 "completing the proof", Fermat statement option "n is greater than 100" replaced by "n is 1").
- Answers: blind re-solve 59/60; the one miss was the solver's slip on tokyo/point-on-curve ((1,2) is not on y² = x³ + 1: 2 ≠ 4). Key (2,3) stands.
- Engine: `git diff --stat origin/main...HEAD -- src/engine` empty.

## Code Review

### Round 1 (hg:code-reviewer, external codex hg)
1. [high] vienna/claim lacked "listed mechanically" → fixed in d0e3f52 (also own-consistency).
2. [major] tokyo/rational hint "whole numbers" vs −5 → fixed in d0e3f52 ("ratio of two integers").
Also in d0e3f52: prompts that referred to another question ("such a system", "the conjecture", "the equation") made standalone.

## Verification

npm run verify passes (check, 107 tests, build) after rebase on origin/main.
