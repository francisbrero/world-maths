# Issue #91 context

## Decisions

- Branch `fix/issue-91-widget-accuracy`, state folder `issue-91`. decided by: coordinator brief
- Madhava readout: `madhava-pi` shows 12 decimals, the other series keep 10. S21 = 3.14159265359563…: cut to 11 places it is MacTutor's 3.14159265359, but rounded to 11 it would show …360, so 11 decimals can't show it; 12 can (3.141592653596 against π 3.141592653590). decided by: default (issue)
- The precision is a field of each series (`decimals`), not a content param, so no level file or validator changes. decided by: default
- Unit circle: the description reads "The half-chord, R sin θ, is half of the chord under the angle 2θ". Visible labels (θ, R, R sin θ, the table title) were already right. The Kusumapura beat alt had the same "half-chord under it" wording and now says "half of the chord under twice that angle". decided by: default (issue: adjust card text that contradicts the widget)
- Diagonal: with digits, the new row offers only 1 to 8 (the issue's "don't offer them" option), matching flipDiagonal and Halle's prompt, which already says to skip 0 and 9. Typing 0 or 9 changes nothing and the status line says why. Binary keeps 0 and 1. decided by: default (issue offered both)

## Story Evidence

- Browser: playwright-core with Chrome for Testing against `npm run dev`, 1280x800 and 390x844, reduced motion, progress set so each era is open. No console errors.
  - Sangamagrama Try it at 21 terms: sum 3.141592653596, target 3.141592653590, off by 0.000000000006. evidence/{laptop,phone}-sangamagrama-21-terms.png
  - Halle Try it: taps give 1, 2; typing 9 at place 2 leaves it empty and shows the reason. evidence/{laptop,phone}-halle-typed-9.png
  - Vienna Try it (binary): first tap gives 0, help line unchanged. evidence/{laptop,phone}-vienna-binary.png
  - Kusumapura beat 4 alt and Try it, Maragheh Try it: new description. evidence/{laptop,phone}-{kusumapura,maragheh}-unit-circle.png
  - Paris Try it (leibniz-pi): still 10 decimals. evidence/{laptop,phone}-paris-leibniz.png
- Cards re-read: Sangamagrama beat 3 and takeaway already say 21 terms give 3.14159265359 (MacTutor); Paris, Maragheh, Vienna unchanged; Halle prompt already says to skip 0 and 9.

## Code Review

### Round 1 (hg:code-reviewer, external codex), MATERIAL_FINDINGS false
1. [major] evidence lacked npm run verify and a failing-before check → both run and recorded below.
2. [major] series.test restated the `decimals` constants → dropped; SeriesSum.test checks the readout.
3. [major] stepSymbol 20-step traversal repeated the tap-cycle test → dropped.
4. [major] second unit-circle test repeated the figure test's wording → dropped; one focused assertion on the radius variant kept.

## Verification

- Failing before: with the five widget sources from origin/main and the new tests, 5 tests fail (Madhava 12-decimal readout, unit-circle description ×2, digit stepping, typing 0 or 9); with the fix, 36/36 pass.
- npm run verify passes after rebase on origin/main.
