## Summary

Part of #13. This PR is **complete for Era 1 (Ancient)**. Eras 2 to 5 are left for later PRs, one per era as the issue asks, so #13 stays open.

**Objective:** the game needs real history and questions in place of the placeholder. With #11's loader, a level file added to `src/content/levels/` appears in the game with no code change.

**What changes:** a new `src/content/levels/02-ancient.json` covering the six Ancient locations from `docs/content/eras.md`: Babylon, Thebes, Alexandria, Syracuse, Kusumapura (Pataliputra) and Jiankang (Nanjing). Each location has a card (title, date, 3 paragraphs that keep every caveat Note from eras.md) and 10 multiple-choice questions on its breakthrough. Every question has a hint and an explanation that works out the answer, with no calculator needed. `levels.test.ts` gains a content-track check for every non-placeholder level: 2 or 3 paragraphs, exactly 10 questions, no repeated prompts, a hint and an explanation on every question, and distinct options. No engine code changes.

**Review decisions (all settled with the issue owner at intake):**
- **Map:** the level uses `modern-world`, not eras.md's `ancient-world`. The engine has no `ancient-world` yet, and `getBaseMap` throws on an unknown id. Switch it when #6 adds era maps.
- **Placeholder:** `01-placeholder.json` stays. Ancient is order 2, so later eras take orders 3 to 6. Until #5 and #7 let players move between levels, the app still opens on the placeholder.
- **Story 1** was added to the issue body at intake.

**Follow-up:** Eras 2 to 5 (#13). The Ancient cards can only be clicked in the UI once #4, #5 and #7 land. No correctness, data or compatibility risks are known.

## Evidence

- **Story 1** (the era's level file loads through the game's loader, each location with a 3-paragraph card and 10 questions with hints and explanations): **met.** Vite's `ssrLoadModule('/src/content/levels/index.ts')` (the module `App.tsx` imports) returns the `ancient` level at order 2 on `modern-world`, with 6 locations. Each has `paragraphs=3 questions=10 hints=10 explanations=10`. The dev server's `index.ts` imports `./02-ancient.json`. **Gap:** the UI can't open these cards yet (#4, #5, #7).
- **Passes npm test:** `./02-ancient.json is a valid level` (existing check) and 6 new content-track tests pass. A deliberate break (9 questions, a missing hint, a duplicate prompt) failed 3 of them as intended.
- **Facts match eras.md's sources; every answer worked out:** an independent MacTutor check of the 9 cited pages found 0 wrong facts. Wording that went beyond the cited pages was tightened, and questions resting on uncited claims were replaced. An independent re-solve, run without the answer key, agreed on all 60 answers and found no question with a second defensible option. The six locations match eras.md exactly (names, order, lat/lon). Each answer is worked out in the [supporting comment](https://github.com/francisbrero/world-maths/pull/21#issuecomment-7854427803).
- **No engine changes:** `git diff --stat origin/main...HEAD -- src/engine` is empty.
- **Checks:** `npm run check`, `npm test` (43 passed) and `npm run verify` pass at 867d383. The only later commit touches the state folder. No CI is configured (profile: none), so the local `npm run verify` is the gate.

Things to double-check: these follow eras.md and MacTutor, but some sources differ. Rhind papyrus: 87 problems (some count 84 numbered ones), copied c. 1650 BCE (some modern sources say c. 1550 BCE). Kusumapura's site is uncertain, and the card says so.

Size: L, 591 lines of JSON content in 1 file, plus 16 test lines.

## Rollback

Revert the merge commit. The level file is self-contained, and nothing else reads it.

[Supporting evidence](https://github.com/francisbrero/world-maths/pull/21#issuecomment-7854427803)

🤖 Generated with [Claude Code](https://claude.com/claude-code)

<!-- harness-review: head=1a76587fc8868eba886759a2f0b546f8037bb240 reviewer=external codex=hg -->
