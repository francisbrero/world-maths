# Context — issue #1

## Decisions

- Merge the PR once open, so work can move on (user, 2026-12-18)
- Skip the code-reviewer and post-PR reviewer when an item has little to no risk, in the interest of time (user, 2026-12-18). Applied here: code review round 2 and the P5 post-PR review are skipped

- Proceed story-less (user, 2026-12-18)
- Requirements as written, size S; files: src/engine/types.ts, src/engine/validate.ts (hand-written, no new dependency), src/engine/checkAnswer.ts, src/content/levels/01-placeholder.json, src/content/levels/index.ts (imports and validates the one file; discovery is #11) (user, 2026-12-18)
- Plan review loop skipped: change under ~200 lines (CLAUDE.md, "Keep plans short")
- Branch: feat/issue-1-content-format, base main
- Size M measured (202 prod lines, 5 files) vs S estimate: continue at M as one PR; the pieces aren't testable apart (user, 2026-12-18)
- Build done inline instead of in a Sonnet subagent: one small phase, faster for a personal repo (CLAUDE.md speed trim)
- Plan approved; plan.md frozen (user, 2026-12-18). Assumed default: placeholder pin at Alexandria (31.2001 N, 29.9187 E)

## Gates

- Nothing-left check: NOTHING_MERGED
- Blockers: READY
- Story pre-flight: pass — no stories (confirmed) — story-less: engine plumbing, acceptance criteria and tests are the evidence (user, 2026-12-18)
- Gate 1: requirements confirmed as written, size S (user, 2026-12-18)
- GATE_B_NOT_VERIFIED (no marker)
- Gate 3: open the PR (user, 2026-12-18)
- Build: done 2026-12-18T20:39Z 371a11089e26f137b75616fcda8c052f00af0b2c
- Simplify: by hand on src/engine/validate.ts, types.ts, checkAnswer.ts, src/content/levels/index.ts, 01-placeholder.json and both tests: validate.ts's duplicated non-empty-string check folded into Checker.text, the type annotation workaround dropped; stale words 0/0. The 10 mirror hits are the sites this change created (types, validator, checkAnswer, tests), all in Phase 1
  mirror: 10 hits: git grep -n -E 'answerIndex|checkAnswer' -- src
  PLAN_GREPS 1 greps; mirror 10 hits; stale 0 hits
  check: npm run check → exit 0, gate-pass: passed in 1s, recorded for tree 2f8c63895ad174fce1501e6b71b52e8619762dce at 325ce39d03abc46fd04fbb6283b3b817b3a76cda: npm run check
  test: npm test → exit 0, Tests  18 passed (18), gate-pass: passed in 1s, recorded for tree 2f8c63895ad174fce1501e6b71b52e8619762dce at 325ce39d03abc46fd04fbb6283b3b817b3a76cda: npm test

## Plan Review

- Skipped: plan under ~200 lines (CLAUDE.md, "Keep plans short"). Plan greps: PLAN_GREPS 1 greps; mirror 0 hits; stale 0 hits

## Code Review

Round: 1/2
Reviewer: external (codex hg)
Reviewed head: 0e1027459ba8c7d10ec05daf05666057249058f2
MATERIAL_FINDINGS: false
- 1 [major] [test] levels.test.ts indexOf -1 makes wrong-option rows pass for the wrong reason → fixed in 81f4633 (asserts the option exists). red on: "I don't know" removed from the level → row fails on `expected -1 not to be -1`
- 2 [major] [test] no mutation recorded for "loads and passes validation" → fixed in 81f4633 (Test Evidence). red on: answerIndex 7 in 01-placeholder.json → levels.test.ts fails at import with "01-placeholder.json: geographies[0].questions[0].answerIndex must be an integer from 0 to 3"
- 3 [minor] [test] Story Evidence claimed vite build bundles the level; nothing in the app imports it yet → fixed in 81f4633 (reworded)
Round 2: skipped — user rule (2026-12-18): skip code-reviewer and post-PR reviewer when risk is low. Round 1 had no material findings; the fixes are one test assertion and evidence wording
Converged at: 0e1027459ba8c7d10ec05daf05666057249058f2 (round 1, MATERIAL_FINDINGS false; fixes after it are test/docs only)
Marker: <!-- harness-review: head=0e1027459ba8c7d10ec05daf05666057249058f2 reviewer=external codex=hg -->

## Post-PR Review

- skipped — user rule (2026-12-18): skip the post-PR reviewer when risk is low; commits after convergence are one test assertion and state docs

## Verification

HEAD 5ccaac38fd9594d678063eadd4c6f779446350a9 (verify subagent, edited nothing)
- CHECK: pass — gate-pass: passed in 1s, recorded for tree 94ccf80b016adafdc01c6391b642039a84f2031d at 5ccaac38fd9594d678063eadd4c6f779446350a9: npm run check
- TEST: pass — Tests  18 passed (18) — gate-pass: passed in 1s, recorded for tree 94ccf80b016adafdc01c6391b642039a84f2031d at 5ccaac38fd9594d678063eadd4c6f779446350a9: npm test
- PRE_PR: pass — ✓ built in 72ms — gate-pass: passed in 2s, recorded for tree 94ccf80b016adafdc01c6391b642039a84f2031d at 5ccaac38fd9594d678063eadd4c6f779446350a9: npm run verify

## In-flight Re-check

## CI Green Gate

- No CI: profile required check is `none`; the local pre-PR gate (npm run verify) is the gate (CLAUDE.md)

## Test Evidence

- Criterion "placeholder level loads and passes validation" — src/content/levels/levels.test.ts > "loads and passes validation" — asserts levels has 1 level and the strawberry prompt — `npx vitest run src/engine src/content` → pass. red on: answerIndex 7 in 01-placeholder.json → fails at import with the validator message naming the file and field
- Criterion "validation rejects a malformed level with a useful message" — src/engine/validate.test.ts > "rejects %s, naming the file and field" (11 rows: root, missing title, order, empty geographies, lat range, history item, empty questions, one option, answerIndex range, hint type, duplicate id) — each asserts the exact "a.json: <path> <problem>" message → pass. red on: answerIndex max widened to 99 → "rejects answerIndex out of range" failed
- Criterion "checkAnswer accepts 3, rejects 1, 2, I don't know" — levels.test.ts > "checkAnswer on %s returns %s" (4 rows), each first asserts the option exists in the level → pass. red on: "I don't know" removed from the level → that row fails (index -1); red on: `===` changed to `>=` → "I don't know" row failed
- Durations: every new test under 5 ms; none over the 2 s budget

## Story Evidence

- Story-less (user, Gate 1). Criterion "No file in src/engine/ names a specific place or question" — `git grep -n -i -E 'strawberry|alexandria|placeholder|modern-world|lorem' -- src/engine` — caller: repo search — observed: no matches (exit 1)
- Real-system run: none possible yet. Nothing in the app imports src/content/levels/index.ts until rendering lands, so `vite build` does not bundle the level; the vitest run loads and validates the real JSON file through the content index. `npm run verify` passes

## Docs Impact

- storyline.md — N/A: decision 2 already describes one JSON file per level validated against the engine types; nothing changes
- AGENTS.md — N/A: Layout already names src/engine/ and src/content/levels/
- README.md — N/A: no command or setup change

## Size

- Measured (P4): source numstat; prod 202 lines, 5 files → M, unchanged since P3 (tests 67 lines, not budgeted)
- Measured (P3): source numstat; prod 202 lines, 5 files → M (validate.ts 111, types.ts 43, 01-placeholder.json 36, checkAnswer.ts 6, index.ts 6); continue at M (user)
- Estimate (P1): S — types (~40 lines), validation (~80), checkAnswer (~5), one JSON level, a content index; tests not budgeted

## Worktrees

- /Users/francis/world-maths/.claude/worktrees/issue-1-content-format · feat/issue-1-content-format · PR # (own, created)

## Implementation Summary

### What changed and why

- src/engine/types.ts — Level, Geography, Card, Question content types (map is a plain string id)
- src/engine/validate.ts — validateLevel(data, source): hand-written checks, throws "<source>: <field path> <problem>"; unique question/geography ids
- src/engine/checkAnswer.ts — optionIndex === answerIndex
- src/content/levels/01-placeholder.json — one level, Alexandria pin, lorem ipsum card, strawberry question (answerIndex 2 = "3")
- src/content/levels/index.ts — imports and validates the one level (discovery is #11)
- src/engine/validate.test.ts, src/content/levels/levels.test.ts — tests per criterion

### Review findings accepted as-is

### Unresolved / deferred findings
