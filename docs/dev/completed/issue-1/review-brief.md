# Handoff → REVIEW   (from P3, 2026-12-18, HEAD 371a11089e26f137b75616fcda8c052f00af0b2c)
## Target
Worktree: /Users/francis/world-maths/.claude/worktrees/issue-1-content-format
Head: 371a11089e26f137b75616fcda8c052f00af0b2c
Base: main
Pending tasks: none
## Read first
Intent: content types (src/engine/types.ts), a hand-written validateLevel(data, source) that throws "<source>: <field path> <problem>" (src/engine/validate.ts), checkAnswer (src/engine/checkAnswer.ts), the placeholder level JSON and a content index that validates it (src/content/levels/).
Files: the 5 above plus src/engine/validate.test.ts, src/content/levels/levels.test.ts
/Users/francis/world-maths/.claude/worktrees/issue-1-content-format/docs/dev/active/issue-1/plan.md ## Phase 1
## Settled
Story-less; size M accepted (user); hand-written validator; map is a plain string; Alexandria pin (assumed default); build inline
## Done and verified
check: gate-pass: passed in 1s, recorded for tree 2f8c63895ad174fce1501e6b71b52e8619762dce at 325ce39d03abc46fd04fbb6283b3b817b3a76cda: npm run check
test: gate-pass: passed in 1s, recorded for tree 2f8c63895ad174fce1501e6b71b52e8619762dce at 325ce39d03abc46fd04fbb6283b3b817b3a76cda: npm test
pre-PR gate: gate-pass: passed in 2s, recorded for tree bac2b6f225a150efc2d5624064ab9aee204cfb25 at 371a11089e26f137b75616fcda8c052f00af0b2c: npm run verify
(later commits touch only docs/dev/active/issue-1/)
## Open
Look hardest at validate.ts: field paths in messages, the answerIndex range against options, optional hint and explanation
## Do not
Flag missing rendering, discovery (#11) or V2 rotation; flag lorem ipsum content
## Size
M — 202 prod lines, 5 files (numstat)
## Evidence
### Test Evidence
- Criterion "placeholder level loads and passes validation" — src/content/levels/levels.test.ts > "loads and passes validation" — asserts levels has 1 level and the strawberry prompt — `npx vitest run src/engine src/content` → pass
- Criterion "validation rejects a malformed level with a useful message" — src/engine/validate.test.ts > "rejects %s, naming the file and field" (11 rows: root, missing title, order, empty geographies, lat range, history item, empty questions, one option, answerIndex range, hint type, duplicate id) — each asserts the exact "a.json: <path> <problem>" message → pass. red on: answerIndex max widened to 99 → "rejects answerIndex out of range" failed
- Criterion "checkAnswer accepts 3, rejects 1, 2, I don't know" — levels.test.ts > "checkAnswer on %s returns %s" (4 rows) → pass. red on: `===` changed to `>=` → "I don't know" row failed
- Durations: every new test under 5 ms; none over the 2 s budget
### Story Evidence
- Story-less (user, Gate 1). Criterion "No file in src/engine/ names a specific place or question" — `git grep -n -i -E 'strawberry|alexandria|placeholder|modern-world|lorem' -- src/engine` — caller: repo search — observed: no matches (exit 1)
- Real-system run: `npm run verify` (tsc, oxlint, vitest, vite build) bundles the JSON level through src/content/levels/index.ts; no UI exists yet (rendering is out of scope)
### Docs Impact
- storyline.md — N/A: decision 2 already describes one JSON file per level validated against the engine types; nothing changes
- AGENTS.md — N/A: Layout already names src/engine/ and src/content/levels/
- README.md — N/A: no command or setup change
