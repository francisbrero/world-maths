## Summary

Closes #94. A new widget, `unit-fractions`, and Thebes now uses it. In its default mode the player splits a fraction of a loaf into different unit fractions, typing or nudging 1/n. They can also add the biggest piece that fits, or show the Rhind papyrus's own split from its 2/n table. The other mode, `mode: 'rhind-circle'`, draws the rule "take away 1/9 of the diameter and square the rest" over a true circle. It shows both areas, how far off the square is, and the π the rule amounts to, 256/81 ≈ 3.1605. Thebes's Try it is now the split mode on 2/7, 2/13 and 6/10, in place of number-bases. Its second story beat now draws 6/10 = 1/2 + 1/10 as a loaf instead of a formula.

## Decisions I made (change any)

1. **Params.** `mode?: 'split' | 'rhind-circle'`, as the issue names it. split takes `fractions?` (1 to 6 pairs, 2 ≤ num < den ≤ 999) and `pieces?` (the split the figure draws, by default the table's, or else the greedy one). rhind-circle takes `diameter?` (1 to 99) and `takeAway?` (2 to 20). All four are in docs/game-cards.md.
2. **Fractions stay as written.** 6/10 is a loaf cut in tenths, not 3/5, as in the papyrus's loaf problems.
3. **The 2/n table** is the 50 rows from 2/3 to 2/101 on Wikipedia's *Rhind Mathematical Papyrus 2/n table*. The reviewer checked every row by hand against the known values. A test checks that each row's pieces are all different and sum exactly to 2/n. Sums use BigInt, so they are exact.
4. **The first piece offered is 1/den** (1/7 for 2/7), so the player soon runs into the rule that pieces must differ. After each piece, 1/(k + 1) is offered next. A split can have at most 8 pieces.
5. **The circle mode also lets the player change k.** Of 1/2 to 1/20, taking away 1/9 comes closest to π, and the widget says so. When the side has no short decimal, the square reads as a fraction, e.g. (80/9)² ≈ 79.01, so no rounded equality is false.
6. **Thebes uses the split mode for its Try it** and gets one beat figure. The circle already has the Problem 50 papyrus beat and three questions, so `rhind-circle` is built and in the gallery but no level uses it yet.
7. **No engine text names the papyrus.** The button is "The 2/n table", and the Thebes prompt and takeaway tie it to the papyrus. The engine still has `RHIND_2N_TABLE` and the mode name `'rhind-circle'`. The issue names the mode, and the table is the widget's data.
8. **`unit-fractions` is appended at the end** of `EXPLORABLE_KINDS`, the registry and the catalogue table. That keeps the edits to shared files small.

## Evidence

Headless Chrome (playwright-core) against `npm run dev`, at 1280x800 and at 390x844 as a touch device. No console errors (one 404 is the gallery page's missing favicon).

**Gallery, split mode, interactive and figure** (2/13 after one "Biggest piece that fits"; the figure is 2/7 = 1/4 + 1/28):

<img src="https://github.com/francisbrero/world-maths/blob/f756e6a9c16a5d90ce67e33100140d549121a10d/docs/dev/completed/issue-94/evidence/laptop-gallery-split.png?raw=true" width="720">

**Gallery, rhind-circle, interactive and figure:**

<img src="https://github.com/francisbrero/world-maths/blob/f756e6a9c16a5d90ce67e33100140d549121a10d/docs/dev/completed/issue-94/evidence/laptop-gallery-circle.png?raw=true" width="720">

**Thebes in the real card:** beat 2, and the Try it after adding 1/7 and 1/8:

<img src="https://github.com/francisbrero/world-maths/blob/f756e6a9c16a5d90ce67e33100140d549121a10d/docs/dev/completed/issue-94/evidence/laptop-card-beat-2.png?raw=true" width="600">
<img src="https://github.com/francisbrero/world-maths/blob/f756e6a9c16a5d90ce67e33100140d549121a10d/docs/dev/completed/issue-94/evidence/laptop-card-try-it.png?raw=true" width="600">

**On a phone:** beat 2; the Try it after "The 2/n table" on 2/13; the circle at diameter 10 (the fraction readout) and its figure; the split figure:

<img src="https://github.com/francisbrero/world-maths/blob/f756e6a9c16a5d90ce67e33100140d549121a10d/docs/dev/completed/issue-94/evidence/phone-card-beat-2.png?raw=true" width="230"> <img src="https://github.com/francisbrero/world-maths/blob/f756e6a9c16a5d90ce67e33100140d549121a10d/docs/dev/completed/issue-94/evidence/phone-card-try-it.png?raw=true" width="230"> <img src="https://github.com/francisbrero/world-maths/blob/f756e6a9c16a5d90ce67e33100140d549121a10d/docs/dev/completed/issue-94/evidence/phone-gallery-circle.png?raw=true" width="230"> <img src="https://github.com/francisbrero/world-maths/blob/f756e6a9c16a5d90ce67e33100140d549121a10d/docs/dev/completed/issue-94/evidence/phone-gallery-split-figure.png?raw=true" width="230">

- **`npm run verify`:** pass, 907 tests, after rebasing on origin/main at 63fab13 (with #97 to #100).
- **Maths tests:** every 2/n row sums exactly; greedy splits sum exactly and have distinct pieces for every n/d with d ≤ 60. Greedy gives 2/13 = 1/7 + 1/91 and 4/17 = 1/5 + 1/29 + 1/1233 + 1/3039345. The rule gives 8² = 64 against π × 4.5² ≈ 63.617, which is 0.60% over, and 256/81 ≈ 3.1605. 1/9 beats every other k from 2 to 20.
- **The tests catch breakage.** Each of these breaks fails the suite: a wrong table row, a wrong biggest-fit formula, and a wrong implied π.
- **Content rules:** Thebes still has four beats with four visual kinds (quote, figure, artifact, map inset), and its 10 questions are unchanged. The facts are unchanged: 6 loaves for 10 men is 1/2 + 1/10 each (Problem 3), and the table's 2/7 and 2/13 rows match the source.
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: M. About 710 lines of widget code and CSS and 235 test lines in `src/engine/explorables/unit-fractions/`. Shared files get one line each in `types.ts` and the registry, a registry test, gallery samples, the catalogue row and notes, and Thebes's explorable and beat 2.

## Review

One round with `hg:code-reviewer` (Codex), MATERIAL_FINDINGS true. It confirmed the table, the greedy maths, the circle numbers and the Thebes facts.

- **Fixed:** the circle readout rounded the side and the square apart from each other, so diameter 10 showed 8.89² = 79.01, which is false. A side with a short decimal now shows exactly (8.75² = 76.5625). Otherwise it shows as a fraction with ≈.
- **Fixed:** the Take away stepper ran backwards. − now takes away less (1/9 to 1/10).
- **Fixed:** a table split entered in another order wasn't recognised as the table's.
- **Fixed:** the registry was only checked by a count. A test now checks that `getExplorable('unit-fractions')` returns the widget.
- **Kept:** `RHIND_2N_TABLE` and `'rhind-circle'` in the engine (point 7 above). The reviewer agreed.

## Follow-ups (not blocking)

- `rhind-circle` is unused in content. A tap question or a beat could use it, at Thebes or in a comparison with Archimedes at Syracuse.
- The number-bases catalogue row still suggests Thebes, and no level uses that widget there now.

## Rollback

Revert the merge commit. Saved progress is unaffected: no question ids changed.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
