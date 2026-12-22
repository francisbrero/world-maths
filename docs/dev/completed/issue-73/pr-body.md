## Summary

Closes #73. The six places of Era 5 (Madras, Vienna, Moscow, Cambridge, Tokyo, Princeton) are now game cards. Each history is split into four short beats with drawn visuals, each place has a Try it explorable, and each has 10 questions, three of them order, estimate, fill or tap. Only `src/content/levels/05-20th-century.json` changes; there is no engine change. The worked answers for all 60 questions are in a PR comment.

**What each place gets**

| Place | Visuals in the beats | Try it | New question types |
|---|---|---|---|
| Madras | portrait, Ramanujan's letter to Hardy, partitions of 4, p(4), p(9), p(14) | sequence-grower, partitions to 8 | order, fill ×2 |
| Vienna | portrait, the 1931 paper's title in German, Gödel numbering, Hilbert's "We must know" | diagonal-argument, 6 binary rows | estimate, order, fill |
| Moscow | portrait, the Grundbegriffe title page, the addition axiom, two-dice chart | probability-sim, two dice | fill ×2, order |
| Cambridge | portrait, add-one machine, the paper's heading, "Can machines think?" | turing-machine, add 1 to 1011 | fill ×2, order |
| Tokyo | map inset, y² = x³ − x + 1, portrait of Taniyama, Frey's curve | elliptic-curve y² = x³ + 1, adding points | tap, fill, order |
| Princeton | Fermat's margin note, portrait, 9³ + 10³ against 12³, the theorem | fermat-search up to 20 | estimate, order, fill |

## Decisions I made (change any)

1. **Four beats per place, 3 or 4 visual kinds each.** The artifacts show real text: the opening of Ramanujan's letter, the German title and byline of Gödel's paper, Kolmogorov's title page, Turing's printed heading, and Fermat's margin note in English. Portraits are the engine's generic medallion, not likenesses.
2. **Vienna's Try it is the diagonal argument** (the catalogue suggests it for Vienna). The takeaway ties it to Gödel's diagonal construction. The turing-machine stays with Cambridge.
3. **Kept question ids when the question is the same, even when its type changed.** Fill: `partitions-five`, `sum-to-100`, `godel-number`, `complement`, `two-coins`, `binary-add`, `cambridge/year`, `years-apart` and `princeton/age`. Estimate: `vienna/year` and `years-open`.
4. **New questions:** one order question per place, and a tap question at Tokyo (`third-point`: where the line through (0, 1) and (2, 3) meets y² = x³ + 1 again). Seven trivia questions are dropped to stay at 10: `madras/job`, `vienna/birthplace`, `moscow/undergraduate`, `cambridge/turing-test`, `tokyo/rational`, `tokyo/point-on-curve` and `princeton/seven-years`. Their facts survive in the beats or the order questions.
5. **Beat figures don't give away a question's answer.** The beats use the partitions of 4 (the question asks about 5), (2, 1, 1) → 60 (the question codes (3, 1, 2)), 9³ + 10³ against 12³ (the question asks about 6³ + 8³), and the curve y² = x³ − x + 1 (the questions use other curves).
6. **Tolerances.** Gödel's year accepts 1929 to 1933, which covers the 1930 announcement. Fermat's "how many years open" accepts 350 to 370, because the note dates from somewhere in the 1630s.
7. **The Tokyo tap figure has its own view** (x from −2 to 3, y from −4 to 4), so its three targets sit at least 63px apart on a phone.
8. **Gödel reached Vienna in 1923**, as MacTutor (the eras.md source) says. Wikipedia says 1924. The order question holds either way.

## Evidence

Headless Chrome (playwright-core) against `npm run dev`, at 1280x800 and 390x844, with reduced motion and progress set so Era 5 is open. For all six places I checked every beat, the Try it step before and after "Show me", and every non-choice question. There were no console errors.

**Madras** (beats 1 to 4, Try it after "Show me", order and fill questions):

<img src="https://github.com/francisbrero/world-maths/blob/9bb4dae052c43341979a55c406774dd9bd8fbc83/docs/dev/completed/issue-73/evidence/madras-laptop.png?raw=true" width="720">

**Tokyo** (beats 1 to 4, Try it, tap and order questions), and the tap question on a phone:

<img src="https://github.com/francisbrero/world-maths/blob/9bb4dae052c43341979a55c406774dd9bd8fbc83/docs/dev/completed/issue-73/evidence/tokyo-laptop.png?raw=true" width="720"> <img src="https://github.com/francisbrero/world-maths/blob/9bb4dae052c43341979a55c406774dd9bd8fbc83/docs/dev/completed/issue-73/evidence/tokyo-tap-phone.png?raw=true" width="220">

- **Tap hotspots:** each hotspot's centre equals the centre of the drawn point, both on a laptop (916,545 · 988,577 · 1133,642) and on a phone (108,636 · 166,662 · 282,714).
- **Answers:** an independent agent re-solved all 60 questions from a sheet without answers and matched 60/60.
- **Facts:** a second agent checked the beats, visuals, takeaways and explanations against the eras.md sources. It found four problems, all now fixed: Turing's heading now quotes the whole printed bracket; "doctorate" is now "doctoral thesis" (the degree came in 1930); Kolmogorov's Markov work no longer comes after 1933 (it was 1931); and the eight papers of 1925 are now "written as an undergraduate".
- **`npm run verify`:** pass, 865 tests, after rebasing on origin/main at 204de02.
- **Engine:** `git diff --stat origin/main...HEAD -- src/engine` is empty.

Size: M, one JSON file (374 lines added, 107 removed), plus the state folder.

## Review

`hg:code-reviewer` (Codex) ran one round, MATERIAL_FINDINGS true. Fixed: `two-coins` now asks for lowest terms or a decimal, and "25 %" is accepted. The Tokyo prompt now says "two rational points with different x". The Princeton takeaway now says "positive whole numbers". The `years-apart` hint now leads to 39. The remaining finding: `npm test` doesn't check the game-card rules (explorable present, two visual kinds, three non-choice questions). I checked them by hand and left the test as a follow-up below.

## Follow-ups (not blocking)

- **A test for the game-card content rules.** `levels.test.ts` should check that each place has an explorable, at least 2 visual kinds and at least 3 non-choice questions of at least 2 new types. It is left out here because the test file is shared with the four other era sessions, and their eras are not converted yet.
- **Superscript ⁿ in formulas.** In "xⁿ + yⁿ ≠ zⁿ" and Frey's curve, the formula font seems to lack the ⁿ glyph, so it falls back to a larger one. It is readable but uneven.

## Rollback

Revert the merge commit. Saved progress keeps working: kept questions keep their ids, and a saved id that no longer exists is simply never shown.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
