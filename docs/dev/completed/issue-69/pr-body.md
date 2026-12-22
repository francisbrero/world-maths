## Summary

Closes #69. Every place in the Ancient level now plays as a game card: a story in 4 short beats with drawn visuals, a Try it explorable, and 10 questions that mix the new question types with multiple choice. Only `src/content/levels/01-ancient.json` changes (plus this issue's state folder and screenshots). No engine code changes.

**What changes, per place**

| Place | Beats (visuals) | Try it | Non-choice questions |
|---|---|---|---|
| Babylon | number-bases figure of 1,1,1 = 3,661; formula 1,30 = 90; YBC 7289 tablet; map inset | number-bases: count in sixties | 2 fill, order, estimate |
| Thebes | the papyrus's opening words; 6/10 = 1/2 + 1/10; Problem 50 papyrus; map inset | number-bases: Egyptian numerals | 2 fill, order, estimate |
| Alexandria | Euclid portrait; Elements Book I scroll; 2 × 3 × 5 + 1 = 31; "no royal road" quote | sequence-grower: primes to 100 | tap, 2 fill, order |
| Syracuse | Archimedes portrait; polygon-squeeze at 6 sides; 3 10/71 < π < 3 1/7; map inset | polygon-squeeze: 6 to 96 sides | fill, estimate, order |
| Kusumapura | map inset; the π rule as a quote; (100 + 4) × 8 + 62,000; unit-circle figure (R = 3,438) | unit-circle: half-chords every 3°45′ | 2 fill, estimate, order |
| Jiankang | Zu Chongzhi portrait; the Sui history's bounds; fraction-approx figure; map inset | fraction-approx: fractions for π | 2 fill, order, estimate |

`history` is gone from every card; each `keyFact` stays. Beats run 25 to 45 words. Every place uses 4 visual kinds.

**Question ids.** Choice questions that became fill or estimate questions asking the same thing keep their ids (`place-value`, `one-thirty`, `circle-area`, `pi-value`, `older-text`, `product-plus-one`, `gcd`, `sides`, `decimal`, `rule`, `year`, `decimals`, `whole-part`). New: `sixty-order`, `before-pythagoras`, `circle-steps`, `next-prime`, `proof-steps`, `order-bounds`, `half-chord-30`, `sine-word`, `pi-timeline`, `years-apart`. Dropped to make room: `tablets`, `no-zero`, `museum`, `which-prime`, `life`, `sicily`, `closest`, `verse`, `nanjing`, `son`. Each dropped fact is still in the story.

## Decisions I made
- **Babylon and Thebes both use number-bases**, as the catalogue suggests: Babylonian wedges for one, Egyptian hieroglyphic numerals for the other. Nothing in the catalogue plays with unit fractions or the Rhind circle rule.
- **Only Alexandria has a tap question**, on the primes figure (tap the prime after 23). number-bases glyphs are too small and too close together for 44px hotspots. The unit-circle and fraction-approx figures label the very parts a tap question would ask for.
- **Jiankang's fraction-approx runs to 120, not 113.** At 113 the widget clips the 355/113 label at the right edge (see follow-ups).
- **Facts from outside eras.md's sources:** the Rhind opening words (Wikipedia, Rhind Mathematical Papyrus), Aryabhata's radius of 3,438 (Wikipedia, Āryabhaṭa's sine table), jya → jiba → jaib → sinus (MacTutor, Trigonometric functions) and Archimedes starting from hexagons (Measurement of a Circle, Prop. 3). The unit-circle widget computes modern sines, and the card never says it reproduces Aryabhata's numbers digit for digit.
- **Kept MacTutor where Wikipedia differs:** c. 1650 BCE for the Rhind copy (Wikipedia gives c. 1550) and 87 problems (Wikipedia counts 91, numbered 1 to 87 plus four with a B).
- **Slider tolerances:** exact for the 2-decimal π values (3.16, 3.14); ±10 years for "About when did Aryabhata finish…"; ±50 and ±30 years for the two date-difference sliders (the second accepts 678, 679 and 680, since there is no year 0).
- **No new content-rule test.** `npm test` validates every beat, visual, explorable and question type, but not "at least 3 non-choice, 2 new types, 2 visual kinds". Five era sessions run at once and each edits only its own level file, so that test is a follow-up rather than a shared-file change here. All six places meet the rules today.

## Evidence
- **npm run verify passes**: check, 65 test files and 865 tests (including `01-ancient.json is a valid level` and the content-track rules for all six places), and the build.
- **Every answer worked out**: in a PR comment below. An independent agent re-solved all 60 questions with the answers hidden: 60 of 60 matched, with no second defensible answer.
- **Facts checked**: an independent agent checked every beat, visual, takeaway, answer and explanation against the MacTutor pages eras.md cites, plus Wikipedia's Rhind and sine-table pages, and recomputed every number. It found 0 wrong claims. I tightened its 8 overstated wordings: "hieroglyphic" numerals, "most of" the papyrus in the British Museum, the Elements "proves its results" from its axioms, "after the plane geometry", Aryabhata's 24 numbers as summed differences, the Zhui Shu lost "in the early 12th century", and two more.
- **Played in the real card** (`npm run dev`, headless Chromium, 1280×1300 and 390×844 as a touch phone): every beat, every Try it, and every question type in all six places. All 23 order, estimate, fill and tap questions answered right in the real card, including "62,832", "sixty" and "64 square units". The tap hotspots sit on 25, 27 and 29.
- **No engine changes**: `git diff --stat origin/main...HEAD -- src/engine` is empty.

**Babylon on a phone:** story beats 1 and 3, Try it, and an order question answered right

<img src="https://github.com/francisbrero/world-maths/raw/feat/issue-69-game-cards-era-1/docs/dev/completed/issue-69/evidence/phone-babylon-beat1.png" width="200"> <img src="https://github.com/francisbrero/world-maths/raw/feat/issue-69-game-cards-era-1/docs/dev/completed/issue-69/evidence/phone-babylon-beat3.png" width="200"> <img src="https://github.com/francisbrero/world-maths/raw/feat/issue-69-game-cards-era-1/docs/dev/completed/issue-69/evidence/phone-babylon-tryit-shown.png" width="200"> <img src="https://github.com/francisbrero/world-maths/raw/feat/issue-69-game-cards-era-1/docs/dev/completed/issue-69/evidence/phone-babylon-order.png" width="200">

**Alexandria on a phone:** story beat 3, Try it, and the tap question (wrong, then right)

<img src="https://github.com/francisbrero/world-maths/raw/feat/issue-69-game-cards-era-1/docs/dev/completed/issue-69/evidence/phone-alexandria-beat3.png" width="200"> <img src="https://github.com/francisbrero/world-maths/raw/feat/issue-69-game-cards-era-1/docs/dev/completed/issue-69/evidence/phone-alexandria-tryit-shown.png" width="200"> <img src="https://github.com/francisbrero/world-maths/raw/feat/issue-69-game-cards-era-1/docs/dev/completed/issue-69/evidence/phone-alexandria-tap-wrong.png" width="200"> <img src="https://github.com/francisbrero/world-maths/raw/feat/issue-69-game-cards-era-1/docs/dev/completed/issue-69/evidence/phone-alexandria-tap.png" width="200">

**Review:** blind re-solve, fact check, and one round of hg:code-reviewer (external codex). Fixed from the review: accept "64 square units", "About when" for the year slider, the Thebes Try it prompt now says to type 99 and 999 (the widget nudges by 1 only), and the papyrus length is gone (sources give 5 to 6 m). Deferred: the content-rule test above.

## Follow-ups worth an issue
- **fraction-approx figure clips a highlight label** when the highlighted denominator is the slider's maximum (355/113 with `maxDenominator: 113` shows "355/1").
- **A content-rule test** in `levels.test.ts` for every card with beats: an explorable, at least 2 visual kinds, at least 3 non-choice questions of at least 2 new types. Best added once all five eras land.

Size: L. 355 lines added and 139 removed in 1 content file, plus the state folder and 13 screenshots.

## Rollback

Revert the merge commit. The level file is self-contained.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
