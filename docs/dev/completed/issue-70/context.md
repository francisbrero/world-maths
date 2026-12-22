# Issue #70 context

## Decisions

- Branch feat/issue-70-game-cards-era-2 from origin/main in the session's own worktree (no EnterWorktree, per the launch brief). decided by: user brief
- Explorables follow the catalogue's suggested places: signed-numbers (Bhillamala, range −10 to 10), complete-square (Baghdad, b 10, c 39, al-Khwarizmi's own example), unit-circle (Maragheh, table every 15°), series-sum madhava-pi (Sangamagrama, 25 terms), sequence-grower fibonacci (Pisa, 14 terms, reaching 377). decided by: default
- A question that asks the same thing in a new format keeps its id (times-zero, two-debts, year, ten-roots, rule-use, two-terms, correction, factorial, after-13, spider, sum-six). Dropped: debt-times-fortune, two-one, square, half-hypotenuse, before, europe, name. New: debt-line, rule-steps, area-nine, half-degrees, timeline (Maragheh, Sangamagrama), life-order. decided by: default
- Baghdad's codex shows his example in English ("A square and ten roots are equal to thirty-nine"), not Arabic; the alt says so. Pisa's codex shows the Latin opening of the Liber Abaci's first chapter, with "…" for the words left out. decided by: default
- The tap question asks for the piece of area 9 (x² when x = 3), not "the piece added to both sides": the complete-square figure paints the 5 by 5 corner in the accent colour, which would give that answer away. decided by: default
- Madhava's 11 places: the card says 21 terms of the √12 series give 3.14159265359, as MacTutor does (cut to 11 places; rounded, it takes 22, which the widget's tests use). decided by: fact check
- No new test for the per-place counting rules (explorable present, 2+ visual kinds, 3+ non-choice, 2+ new types): five sessions edit levels at once and the other eras may not be converted yet. Counted by hand and by review; follow-up. decided by: default

## Gates

- Plan review: skipped (content only, short plan)
- Gate 1 / Gate 3: not asked (background run; decisions listed for the PR)
- Tracker: GitHub only
- CI: none; npm run verify is the gate

## Review

Round: 1/1
- Fact check and blind solve (general-purpose agent, MacTutor pages): all 17 non-choice answers matched. Fixed: Madhava wording (21 terms; "the value Madhava gave"), Latin ellipsis, fill alternatives for spider, two-terms, correction.
- Code review (hg:code-reviewer, external codex): fixed fraction spellings and "x = 3" / "a = 5" fills, area-nine hint ("top left"), Sangamagrama timeline items name "the series", sine wording (half the chord under twice the angle). Not changed: counting-rule test (follow-up, see above).

## Story Evidence

npm run dev, playwright-core driving local Chrome headless at 1280x800 and 390x844 (touch). Every beat, Try it and new question type opened in the real card for all five places. Every fill, order, estimate and tap question answered right in the browser ("Correct!"), and every fill accept entry too. Tap hotspot centres match the drawn pieces within 0.3 px. evidence/*.png (Baghdad and Sangamagrama, phone).

## Size

1 content file, src/content/levels/02-medieval.json. No engine or test change.
