## Summary

Closes #91. Three widgets said something slightly wrong. This PR fixes each one and adds a test for it.

- **series-sum, `madhava-pi`:** the readout now shows 12 decimals, up from 10, so the 11th place can be seen. After 21 terms it reads 3.141592653596 against π's 3.141592653590, so its first 11 decimals are 3.14159265359, the value MacTutor says 21 terms give. The other series keep 10 decimals. docs/game-cards.md said 22 terms; it now says 21, as MacTutor does.
- **unit-circle:** the drawing's screen-reader text called sin θ "the half-chord under" θ. It now says the half-chord, R sin θ, "is half of the chord under the angle 2θ". The visible labels (θ, R, R sin θ and the table title) were already right. The Kusumapura beat's alt text had the same wording, and it now says "half of the chord under twice that angle".
- **diagonal-argument, digits:** the new number now uses only the digits 1 to 8. Tapping a place cycles from 1 to 8, the arrow keys do the same, and typing 0 or 9 leaves the place as it is while the status line says why (0.1999… and 0.2 are the same number). The help line adds "Digits run from 1 to 8." Binary rows keep 0 and 1.

**The maths.** Summed exactly, the √12 series gives S21 = 3.14159265359563… and S22 = 3.14159265358793…. Cut to 11 places, S21 is 3.14159265359. Rounded to 11 places it would be 3.14159265360, so an 11-decimal readout could never show MacTutor's value; a 12-decimal readout does. S22 is the first sum within half a unit of the 11th place, which is why the old docs said 22. The test now checks both facts.

**Cards.** Sangamagrama's beat and takeaway already said 21 terms give 3.14159265359. Halle's prompt already told the player to skip 0 and 9. Paris, Maragheh and Vienna read the same as before. The only card text this PR changes is the Kusumapura alt.

## Decisions I made (change any)

1. **12 decimals for `madhava-pi` only.** Precision is a field of each series in `series.ts`, not a content param, so no level file or validator changes. 12 is the fewest decimals that show the 11th place without rounding it away.
2. **Don't offer 0 and 9** (the issue's second option, not a warning). This matches the widget's own Flip the diagonal and Halle's prompt. It also means the first tap gives 1, not a digit that would draw a warning straight away. Typing 0 or 9 still explains the rule, so a keyboard player gets an answer.
3. **Fixed the Kusumapura alt** ("the half-chord under it" became "half of the chord under twice that angle"), because it repeated the wording the issue corrects in the widget.

## Evidence

Headless Chrome (playwright-core) against `npm run dev` at 1280x800 and 390x844, with reduced motion and progress set so each era is open. There were no console errors.

**Sangamagrama, Try it at 21 terms** (laptop, phone):

<img src="https://github.com/francisbrero/world-maths/blob/e4a1e6acd13f4e45f52215ef68fdc5bdcfda0bb4/docs/dev/completed/issue-91/evidence/laptop-sangamagrama-21-terms.png?raw=true" width="360"> <img src="https://github.com/francisbrero/world-maths/blob/e4a1e6acd13f4e45f52215ef68fdc5bdcfda0bb4/docs/dev/completed/issue-91/evidence/phone-sangamagrama-21-terms.png?raw=true" width="260">

**Halle, Try it** (phone): taps give 1 and 2. Typing 9 at place 2 leaves it empty, and the status line explains why. **Kusumapura, Try it** (laptop): its description now reads "The half-chord, R sin θ, is half of the chord under the angle 2θ; it is 1719 for a radius of 3438."

<img src="https://github.com/francisbrero/world-maths/blob/e4a1e6acd13f4e45f52215ef68fdc5bdcfda0bb4/docs/dev/completed/issue-91/evidence/phone-halle-typed-9.png?raw=true" width="260"> <img src="https://github.com/francisbrero/world-maths/blob/e4a1e6acd13f4e45f52215ef68fdc5bdcfda0bb4/docs/dev/completed/issue-91/evidence/laptop-kusumapura-unit-circle.png?raw=true" width="360">

- **Tests:** with the old widget sources and the new tests, 5 tests fail: the 12-decimal Madhava readout, two unit-circle descriptions, digit stepping, and typing 0 or 9. With the fix, all 36 widget tests pass.
- **Also checked:** Vienna's binary row still starts at 0 with the old help line, Paris still shows 10 decimals, and Maragheh has the new description. Screenshots are in `docs/dev/completed/issue-91/evidence/`.
- **`npm run verify`:** pass, 890 tests, after rebasing on origin/main at 2d377a9 (#99).
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

## Review

`hg:code-reviewer` (Codex) ran one round: MATERIAL_FINDINGS false. It confirmed the maths and the card text. I took its four findings: I dropped three tests that repeated other tests, and recorded the verify run and the failing-before check above.

## Rollback

Revert the merge commit.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
