# Issue #69 context

## Decisions
- Branch feat/issue-69-game-cards-era-1 from origin/main in the session's own worktree (no EnterWorktree, per the launch brief). decided by: user brief
- Explorables: Babylon and Thebes both use number-bases (Babylonian and Egyptian numerals, as the catalogue suggests); Alexandria sequence-grower primes; Syracuse polygon-squeeze 6 to 96; Kusumapura unit-circle (3°45′ steps, R = 3438); Jiankang fraction-approx to 120. decided by: default (catalogue)
- fraction-approx uses maxDenominator 120, not 113: at 113 the widget clips the 355/113 label at the right edge (follow-up). decided by: default
- Choice questions turned into fill or estimate questions that ask the same thing keep their ids. Dropped: babylon tablets, no-zero; thebes museum; alexandria which-prime, life; syracuse sicily; kusumapura closest, verse; jiankang nanjing, son. decided by: default (contract: keep ids of the same question)
- One tap question (Alexandria, primes figure). number-bases glyphs are too small and close for 44px hotspots; unit-circle and fraction-approx figures label the parts a tap would ask for. decided by: default
- No new content-rule test in levels.test.ts: five era sessions run at once and each edits only its own level file. Follow-up. decided by: user brief
- Facts beyond eras.md's sources: Rhind opening words and the 4 extra problem numbers (Wikipedia, Rhind Mathematical Papyrus); radius 3,438 for Aryabhata's table (Wikipedia, Āryabhaṭa's sine table); jya → jiba → jaib → sinus (MacTutor, Trigonometric functions); Archimedes starting from hexagons (Measurement of a Circle, Prop. 3). decided by: default

## Gates
- PR: https://github.com/francisbrero/world-maths/pull/85 (rebased on origin/main after #83 and #84; npm run verify: pass, 65 files, 865 tests, build ok)
- Engine diff: `git diff --stat origin/main...HEAD -- src/engine` empty
- Plan review: skipped (content only, short plan)
- Gate 1 / Gate 3: not asked (background run; decisions listed for the PR)
- Tracker: GitHub only
- CI: none; npm run verify is the gate

## Review
- Blind re-solve (independent agent, answers hidden): 60/60 match. Added accept "sixty"/"ninety". Kept 87 problems (MacTutor) and jya → jiba → jaib → sinus (MacTutor).
- Fact check (independent agent, eras.md sources + Wikipedia): 0 wrong claims. Fixed: "hieroglyphic" numerals in the Thebes takeaway, "Most of it" in the British Museum, Elements "proves its results from them", "after the plane geometry", sine table as summed differences, Zhui Shu lost "in the early 12th century". Kept: c. 1650 BCE (MacTutor; Wikipedia gives c. 1550).
- Code review (hg:code-reviewer, external codex): fixed accept "64 square units", "About when" for the year slider (tolerance 10), Thebes Try it prompt (type 99 and 999), dropped the papyrus length. Deferred: a content-rule test (follow-up).

## Story Evidence
npm run dev, playwright-core with headless Chromium at 1280x1300 and 390x844 (touch). Every beat, Try it and non-choice question of all six places looked at on a laptop; all 23 order, estimate, fill and tap questions answered right in the real card ("Correct!"), including "62,832", "sixty" and "64 square units". Phone screenshots of Babylon and Alexandria in evidence/.
