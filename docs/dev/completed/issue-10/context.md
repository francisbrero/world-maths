# Issue #10 context

## Decisions

- Branch feat/issue-10-question-rotation from origin/main at 73b5466 (#20 merged just before, so failed ids go into its saved progress). decided by: default
- Failed ids live in `Progress.failed[levelId][geographyId]` under the existing `world-maths.progress` key, so Reset progress clears them too. Saves from before this change load with `failed = {}` and keep their done locations. decided by: default
- After "No tries left." the card shows a "Next question" button ("Try again" for a pool of 1) instead of switching at once, so the player sees the failed state first. decided by: default
- A card opens on the first question in content order not failed yet; only the move after a fail is random. Keeps the first question an author's opener and keeps the existing tests deterministic. decided by: default
- After a restart (every question failed) the next question is any but the one just failed, when the pool has more than one. decided by: default
- A reopened accomplished card keeps the stamp and locked options but no longer says "Correct!", since with rotation the question shown may not be the one answered (code review round 1, finding 1). decided by: default
- The failed list isn't cleared when a location is completed. decided by: default
- Placeholder pool: strawberry-rs plus 9 letter-counting questions, each with a "Spell it out slowly" hint. decided by: default

## Gates

- Plan review: skipped (CLAUDE.md, under ~200 lines; code ~100 prod lines plus 108 lines of placeholder JSON)
- Gate 1 / Gate 3: not asked (background run; decisions listed for the PR)
- Tracker: GitHub only
- CI: none; `npm run verify` is the gate

## Code Review

Round: 1/2
Reviewer: hg:code-reviewer, external (codex hg)
Reviewed head: 3973ec4
MATERIAL_FINDINGS: false
- [major] [out-of-scope] a reopened accomplished card can say "Correct!" on a question never answered → fixed in c3916e4 (new 'done' status; test asserts no "Correct!"; red on: "Correct!" shown for 'done' → "starts accomplished…" failed)
- [major] [test] "opens on the first question not failed yet" in LocationCard.test.tsx duplicated rotation.test.ts and the App reload test → removed in c3916e4
- [major] [test] no recorded break for the random-pick assertions → evidence only: red on nextQuestion ignoring failed ids recorded below

## Test Evidence

Each new test was seen failing on a deliberate break (reverted after):
- nextQuestion ignores failed ids → rotation "never moves to a failed question…", LocationCard "moves on to a question neither failed nor current…", App "never shows a failed question again…" failed
- recordFail never restarts → progress "recordFail keeps failed ids…", "recordFail restarts a pool of 1 at once", App "never shows a failed question again…" failed
- loadProgress drops failed → progress "progress survives a save and load", App "keeps failed questions out after a reload" failed
- pool-of-1 fallback removed → rotation "stays on the only question of a pool of 1", LocationCard "starts the only question over with Try again…" failed
- firstQuestion ignores failed → rotation "opens on the first question not failed…", App "keeps failed questions out after a reload" failed
- "Correct!" shown on an accomplished reopen → LocationCard "starts accomplished…" failed
- npm run verify at c3916e4: check, 73 tests, build pass

## Story Evidence

npm run dev (port 5181), playwright-core driving local Chrome headless, fresh localStorage:
- Open Alexandria: strawberry question. Pick 1 then 2: "No tries left." and a "Next question" button (evidence/1-no-tries-left-next-question.png)
- Next question: "How many Es are there in excellence?" (evidence/2-rotated.png)
- Reload, open Alexandria: opens on "How many Ss are there in Mississippi?"; saved failed = ["strawberry-rs"] (evidence/3-after-reload.png)
- Fail every remaining question: no question repeated across the 10; with 9 failed the saved list held 9 ids; after the 10th it was [] and Next question showed "How many Ts are there in attention?" (evidence/4-restarted.png)

## Docs Impact

- docs/content.md: rotation is random, never a failed question; the card opens on the first question not failed
- storyline.md: N/A, decision 6 already describes this

## Size

S/M: prod 30 code lines in LocationCard.tsx, 45 in progress.ts, 22 in rotation.ts, 4 in App.tsx, plus 108 lines of placeholder JSON
