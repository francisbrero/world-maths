# Issue #72 context

## Decisions

- Branch feat/issue-72-game-cards-era-4 from origin/main in the session's own worktree (no EnterWorktree, per the launch brief). decided by: user brief
- Four beats per place, four visual kinds each; artifacts carry real wording cut to 32-character lines (Euler's Latin title, the first entry of Gauss's diary, the title page of the 1843 translation). decided by: default
- A question keeps its id when it asks the same thing with the same answer, even when its type changed; otherwise a new id. decided by: default (contract: "keep the id of any question that stays the same question")
- London's Try it is turing-machine bernoulli-steps up to B8 (Lovelace's B7, in her numbering); the text never claims it is her exact program. decided by: default
- Paris uses symmetry-shuffle on the triangle: its 6 moves are the 6 orders of three corners, as in the swaps question. decided by: default
- Halle dates the diagonal argument 1891 and says it is "often told with decimals" (the 1874 proof was different; the 1891 one used two-symbol sequences). The Try it asks to skip 0 and 9. decided by: default + code review
- Kazan's tap figure adds the sphere as a distractor; its Try it keeps flat and hyperbolic. decided by: default
- Hotspots computed from each widget's drawing coordinates, checked outlined in the browser at 1280x800 and 390x844. decided by: default
- No new test for the card rules: levels.test.ts is shared with the four other era sessions. Rules checked by script; follow-up. decided by: default (brief: each session edits only its own level file)

## Gates

- Plan review: skipped (content only, short plan)
- Gate 1 / Gate 3: not asked (background run; decisions listed for the PR)
- Tracker: GitHub only
- CI: none; `npm run verify` is the gate

## Code Review

Round: 1/1
Reviewer: hg:code-reviewer, external (codex hg) plus in-model checks
MATERIAL_FINDINGS: true
- [high] diagonal digits 0 and 9 (0.1999… = 0.2) → the Try it prompt says to skip them
- [high] no test enforces the card rules → follow-up (shared test file); rules checked by script
- [major] sides → first-built, angle-sum → which-triangle get new ids → kept: different questions
- [major] Halle takeaway shows after the first edit but claimed "your number differs" → reworded
- [major] new and carried-over explanations handed sibling answers → removed the leaks (first-built, gauss-order, galois-order, river, week-later, Göttingen year, Kazan year, first-in-print, special-case, ostrogradski, machine, rationals)
- [minor] Königsberg prompt skipped "pick a start" → reworded
- [minor] estimate tolerances accept near years → Kazan prompt now "About when", London already "about"
- [minor] fill accept lists inconsistent → word forms added for 14, 36 and 50

## Test Evidence

- `npm run verify`: check, 865 tests, build pass.
- validateLevel checks every beat (2 to 4, at most 50 words, visual limits), every explorable's params and every question type, including tap figures.

## Story Evidence

`npm run dev`, playwright-core driving local Chrome headless, progress set so Era 4 is open. At 1280x800: every beat and Try it of all six places; at 390x844: every beat. Each tap question shot with hotspots outlined, at both sizes. In the real card, each tap answered wrong then right, each fill and estimate answered right, each order put right with Move up; all read "Correct!". No console errors. evidence/*.png

## Docs Impact

None: content only.
