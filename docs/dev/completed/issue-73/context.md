# Issue #73 context

## Decisions

- Branch `feat/issue-73-game-cards-era-5`, state folder `issue-73`. decided by: coordinator brief
- Every place has 4 beats and 3 or 4 visual kinds. Portraits for Ramanujan, Gödel, Kolmogorov, Turing, Taniyama and Wiles; artifacts show real headings or text (Ramanujan's letter, Gödel's 1931 title in German, Kolmogorov's Grundbegriffe, Turing's paper heading, Fermat's margin note in English). decided by: default
- Explorables: Madras sequence-grower partitions (8 terms), Vienna diagonal-argument (binary, 6 rows; the catalogue suggests Vienna, and Gödel's proof is a diagonal construction), Moscow probability-sim dice-sum, Cambridge turing-machine add-one on 1011, Tokyo elliptic-curve y² = x³ + 1 with addition, Princeton fermat-search up to 20. decided by: default
- Questions kept by id where the question is the same, also when its type changed (choice to fill or estimate): partitions-five, sum-to-100, godel-number, complement, two-coins, binary-add, year (Vienna, Cambridge), years-apart, years-open, age. decided by: default
- New questions: one order question per place (road-to-cambridge, life, timeline, life, timeline, road-to-proof) and a tap question at Tokyo (third-point). Dropped to stay at 10: madras/job, vienna/birthplace, moscow/undergraduate, cambridge/turing-test, tokyo/rational and tokyo/point-on-curve, princeton/seven-years. Their facts stay in the beats or the order questions. decided by: default
- Beat figures avoid giving away a question's answer: partitions of 4 (the question asks p(5)), Gödel coding of (2, 1, 1) (the question codes (3, 1, 2)), 9³ + 10³ vs 12³ (the question asks 6³ + 8³), y² = x³ − x + 1 (the questions use y² = x³ − x and y² = x³ + 1). decided by: default
- Tap hotspots at Tokyo use a set view (x −2 to 3, y −4 to 4) so the three targets sit at least 63px apart on a phone; positions computed from the widget's drawing coordinates and measured in the browser. decided by: default
- No new test for the game-card content rules (explorable present, 2 visual kinds, 3 non-choice questions): levels.test.ts is shared with the four other era sessions, and the other eras are still in the old format until their PRs land. Follow-up. decided by: default
- Gödel came to Vienna in 1923 per MacTutor (the eras.md source); Wikipedia says 1924. Kept 1923; the order question holds either way. decided by: default

## Story Evidence

- Browser: playwright-core with Chrome for Testing against `npm run dev`, 1280x800 and 390x844, reduced motion, progress set so Era 5 is open. Every beat, the Try it step (before and after "Show me") and every non-choice question of all six places checked; no console errors. evidence/madras-laptop.png, evidence/tokyo-laptop.png, evidence/tokyo-tap-phone.png.
- Tap hotspots (Tokyo third-point): hotspot centres equal the drawn point centres on laptop (916,545 / 988,577 / 1133,642) and phone (108,636 / 166,662 / 282,714); nearest two 63.6px apart on the phone.
- Blind re-solve by an independent agent from a sheet without answers: 60/60 match the key. Flags taken: estimate tolerances cover 1930 (Gödel) and 350 to 370 (Fermat).
- Fact check by an independent agent against the eras.md sources: fixed the Turing heading (full "Received … Read …" bracket), Gödel's "doctorate" to "doctoral thesis" (awarded 1930), Kolmogorov's Markov work no longer "went on" (1931 paper), "eight papers, all written as an undergraduate", and the Princeton bridge hint (Taniyama posed the problems).
- Engine: `git diff --stat origin/main...HEAD -- src/engine` empty.

## Code Review

### Round 1 (hg:code-reviewer, external codex)
1. [high] npm test does not check the game-card content rules → content verified by hand; test left as a follow-up (shared test file, other eras not converted yet).
2. [major] two-coins accepted only listed strings → prompt asks for lowest terms or a decimal; "25 %" added.
3. [major] Tokyo prompt over-promised a third point for P and −P → "two rational points with different x".
4. [major] Princeton takeaway "whole numbers" → "positive whole numbers".
5. [minor] years-apart hint pointed at 40 → hint leads to 39.

## Verification

npm run verify passes after rebase on origin/main.
