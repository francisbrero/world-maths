# Plan: issue #49, a key fact for every location

Short plan (CLAUDE.md: keep plans short; background session, plan review skipped).

## Summary
Add a `keyFact` (at most 160 characters, one sentence) to each of the 29 cards in the five level files: the most memorable fact on the card, worded from the card and the sources in docs/content/eras.md.

## Steps
1. For each card pick the fact the card is built around (usually its title), and write it in plain words. Reuse only claims the card already makes.
2. Where a fact leans on a detail beyond the eras.md breakthrough line, check it against the cited MacTutor page.
3. Insert `keyFact` after `history` with a text edit, so the rest of each file keeps its formatting.
4. `npm run verify` (the validator rejects a key fact over 160 characters). Screenshots of one card per era in headless Chrome.

## Scope check
- Content only: the five files in src/content/levels/. No engine change (REVIEW.md failure 1).
- Questions, ids and history text unchanged.

## Gates & tests
- Reused guards: validate.ts (keyFact optional, non-empty, at most 160) runs on every level in levels.test.ts.
- No new test: docs/content.md keeps keyFact optional ("leave it out when no fact stands out").
- Gate: npm run verify.
