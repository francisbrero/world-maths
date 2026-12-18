## Summary

Part of #13. This PR adds **Era 2 (Medieval)**. Eras 3 to 5 come in their own PRs, so #13 stays open.

**What changes:** a new `src/content/levels/02-medieval.json` (id `medieval`, order 2) with the five Medieval locations from `docs/content/eras.md`, in its order and with its coordinates: Bhillamala (Brahmagupta, 628), Baghdad (al-Khwarizmi, c. 820), Maragheh (al-Tusi, c. 1260), Sangamagrama (Madhava, c. 1400) and Pisa (Fibonacci, 1202). Each location has a card with a title, a date and 3 paragraphs, and 10 multiple-choice questions. Every question has a hint and an explanation that works out the answer, and none needs a calculator. The cards keep the two caveat Notes in eras.md: Maragheh (construction began in 1259, directed by al-Tusi) and Sangamagrama (Madhava's writings are lost and known through Nilakantha and Jyesthadeva; MacTutor puts the place near Cochin; the pin is at Irinjalakuda, a disputed identification). No engine or test code changes: `levels.test.ts` already runs the content-track checks on every level.

**Map:** the level uses `modern-world`, not `medieval-world` as eras.md says. `medieval-world` isn't in `src/engine/maps.ts` on main yet (#30 adds it). Switch the `map` field when #30 lands.

## Decisions I made
- Location names drop the country or region in brackets, like the Ancient level: "Bhillamala (Bhinmal)", "Baghdad", "Maragheh", "Sangamagrama", "Pisa".
- `period` is "c. 500 to 1450", the same style as Ancient's.
- The state folder is `docs/dev/completed/issue-13-era-2`, because `issue-13` already holds the Era 1 run.
- Question numbers in made-up exercises (the spider's 5 feet up and 3 feet down, the sine-rule triangles) are ours. The prompts present them as examples, not as quotes from the sources.

## Evidence
- **Loads and passes npm test:** `./02-medieval.json is a valid level`, `level medieval names a known base map (modern-world)`, and `medieval level content > <location> follows the content-track rules` for all 5 locations pass. Each check covers 2 or 3 paragraphs, 10 questions, unique prompts, a hint, an explanation and distinct options.
- **Facts match the sources:** an independent agent checked every card claim, answer and explanation against the five MacTutor pages eras.md cites. It found 0 wrong facts. The imprecise or uncited wording it found was tightened: Brahmagupta's birth year is now hedged, "later" was dropped from his time at Ujjain, al-Khwarizmi's geometric proofs are no longer claimed for every form, Madhava's motive for the correction terms was dropped, and the card now says the Liber Abaci starts the list at the second 1. Kept as they are: c. 820, c. 1260 and "al-Tusi directed it", all from eras.md.
- **Every answer worked out:** an independent agent re-solved all 50 questions without the answer keys. All 50 matched and none had a second defensible option. Each explanation in the file shows the working, for example x² + 10x = 39 → 5² = 25, 25 + 39 = 64, √64 = 8, 8 − 5 = 3. Code review caught a sign error: after 5 terms of 1 − 1/3 + 1/5 − …, Madhava's correction 1/20 is subtracted (0.835 − 0.050 = 0.785). The question now asks for its size.
- **Roster:** the 5 names, the order and the lat/lon match eras.md exactly (25, 72.27; 33.31, 44.36; 37.39, 46.24; 10.34, 76.21; 43.72, 10.4).
- **No engine changes:** `git diff --stat origin/main...HEAD -- src/engine` is empty.
- **Checks:** `npm run verify` passes at b7426c5: 10 test files, 106 tests, and the build. No CI is configured.

**Things to double-check:** 0 ÷ 0 = 0 is Brahmagupta's rule as MacTutor reports it. The card says mathematicians today reject it. "Gurjara dynasty" for Bhillamala is MacTutor's wording; other sources name the Chapa king Vyaghramukha.

**Review:** blind re-solve, fact check, and one round of hg:code-reviewer (external codex). Its findings are fixed in b7426c5, apart from two it marked unverified, which the sources settle (Gurjara wording, the spider problem on MacTutor's Fibonacci page).

Size: L. About 495 lines of JSON content in 1 file, no code.

## Rollback

Revert the merge commit. The level file is self-contained.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
