## Summary

Closes #67. Four widgets from the catalogue in docs/game-cards.md, each in its own folder under `src/engine/explorables/` with a maths module, the component (interactive and figure modes), its CSS, `validate(params)` and tests, and one registry line each:

- **diagonal-argument:** a list of rows with the diagonal marked. The player builds a new row one place at a time (tap, Enter/Space, arrow keys or a typed digit). Each place shows whether it differs from that row's diagonal entry. "Flip the diagonal" fills the whole row, and "New list" deals another list.
- **turing-machine:** a tape with a moving head, and the rule table under it with the next rule marked. Step, Back, Run/Pause and Reset. `add-one` (type a binary input), `copy` (1 to 4 ones), `busy-beaver-2` (6 steps, four 1s), and `bernoulli-steps`: a store of numbers and a five-line program that computes B₂ to B₁₀ one operation at a time, in exact fractions.
- **elliptic-curve:** sliders for a and b on y² = x³ + ax + b. The rational points with small denominators are dots. Tap two (or one twice) to see the chord or tangent, the third point, its mirror and the exact P + Q. "Add two points for me" is the button alternative. A singular curve (4a³ + 27b² = 0) is flagged.
- **fermat-search:** a balance with xⁿ + yⁿ on one pan and zⁿ on the other: squares of area xⁿ, or cubes for n = 3. x, y and z each have a slider with − and + buttons, and n runs from 2 to 5. "Find a triple" or "Find a near miss" cycles through the results, and "Closest z" picks the nearest z.

All four call `onInteract` once, announce changes in a polite live region, and draw in the atlas tokens (ink lines, paper fills, terracotta for the thing to notice, Fraunces labels). Their only animations are CSS transitions: the head sliding, the beam tipping and fills changing. The global reduced-motion rule turns them off. Figure mode returns the bare svg with a 3:2 viewBox, so it fills #75's story beat frame and #76's tap question frame exactly, and it draws the same thing on every render.

Rebased on #74, #75, #76, #77 and #78 (registry lines kept in catalogue order). The only shared file touched is `src/engine/explorables/index.ts`: four imports and four registry lines.

## Screenshots

Headless Chrome at 1280x800 and 390x844, with the phone run as a touch device. Each widget is in a box as wide as the card panel on a throwaway page that this PR does not commit. Rows 11 to 14 render the figure through #75's `Visual` in its 3:2 frame.

| | Laptop | Phone |
|---|---|---|
| diagonal-argument, interactive (one place still matches) | ![laptop-1-diagonal-interactive](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-1-diagonal-interactive.png?raw=true) | ![phone-1-diagonal-interactive](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-1-diagonal-interactive.png?raw=true) |
| diagonal-argument, figure (digits) | ![laptop-2-diagonal-figure](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-2-diagonal-figure.png?raw=true) | ![phone-2-diagonal-figure](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-2-diagonal-figure.png?raw=true) |
| turing-machine add-one, interactive (step 6) | ![laptop-3-turing-interactive-add-one](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-3-turing-interactive-add-one.png?raw=true) | ![phone-3-turing-interactive-add-one](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-3-turing-interactive-add-one.png?raw=true) |
| turing-machine copy, figure | ![laptop-4-turing-figure-copy](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-4-turing-figure-copy.png?raw=true) | ![phone-4-turing-figure-copy](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-4-turing-figure-copy.png?raw=true) |
| turing-machine busy-beaver-2, run to halt | ![laptop-5-turing-interactive-busy-beaver](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-5-turing-interactive-busy-beaver.png?raw=true) | ![phone-5-turing-interactive-busy-beaver](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-5-turing-interactive-busy-beaver.png?raw=true) |
| turing-machine bernoulli-steps, interactive (step 12) | ![laptop-6-turing-interactive-bernoulli](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-6-turing-interactive-bernoulli.png?raw=true) | ![phone-6-turing-interactive-bernoulli](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-6-turing-interactive-bernoulli.png?raw=true) |
| elliptic-curve, interactive: (−1, 0) + (2, 3) | ![laptop-7-elliptic-interactive](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-7-elliptic-interactive.png?raw=true) | ![phone-7-elliptic-interactive](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-7-elliptic-interactive.png?raw=true) |
| elliptic-curve, figure: doubling (3, 5) on y² = x³ − 2 | ![laptop-8-elliptic-figure](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-8-elliptic-figure.png?raw=true) | ![phone-8-elliptic-figure](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-8-elliptic-figure.png?raw=true) |
| fermat-search, interactive: near miss 6³ + 8³ vs 9³ | ![laptop-9-fermat-interactive](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-9-fermat-interactive.png?raw=true) | ![phone-9-fermat-interactive](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-9-fermat-interactive.png?raw=true) |
| fermat-search, figure | ![laptop-10-fermat-figure](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-10-fermat-figure.png?raw=true) | ![phone-10-fermat-figure](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-10-fermat-figure.png?raw=true) |
| diagonal-argument figure in a story beat frame (#75) | ![laptop-11-diagonal-beat](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-11-diagonal-beat.png?raw=true) | ![phone-11-diagonal-beat](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-11-diagonal-beat.png?raw=true) |
| turing-machine figure in a story beat frame | ![laptop-12-turing-beat](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-12-turing-beat.png?raw=true) | ![phone-12-turing-beat](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-12-turing-beat.png?raw=true) |
| elliptic-curve figure in a story beat frame | ![laptop-13-elliptic-beat](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-13-elliptic-beat.png?raw=true) | ![phone-13-elliptic-beat](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-13-elliptic-beat.png?raw=true) |
| fermat-search figure in a story beat frame | ![laptop-14-fermat-beat](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/laptop-14-fermat-beat.png?raw=true) | ![phone-14-fermat-beat](https://github.com/francisbrero/world-maths/blob/aedc84d01651e8b439fd93113d684bec93532349/docs/dev/completed/issue-67/evidence/phone-14-fermat-beat.png?raw=true) |

## Decisions I made (change any)

1. **`bernoulli-steps` is a step machine on a store, not a tape.** No sensible Turing machine computes Bernoulli numbers. The widget shows numbered store cells (A, Σ, B₂, B₄…) and a five-line program, and each step is one operation of B₂ₘ = −(A₀ + A₁B₂ + A₃B₄ + …), with A₀ = −½·(2m−1)/(2m+1) and A₂ₖ₋₁ = 2m(2m−1)…(2m−2k+2)/(2·3…2k). That is the recurrence the 1843 Notes used. It uses modern numbering: B₂ = 1/6, B₈ = −1/30, which the Notes call B₇. The default target is B₈, 24 operations. The widget text names no person; the content can.
2. **Optional params added** (the contract allows them; each `validate.ts` documents its own):
   - diagonal-argument: `rows` is a count (3 to 8) or a list of strings.
   - turing-machine: `input` (add-one: 1 to 8 binary digits; copy: 1 to 4 ones), `upTo` (bernoulli-steps: 2 to 10, even) and `step` (the step figure mode draws).
   - elliptic-curve: `view` (`{x: [min, max], y: [min, max]}`, within ±50). a and b must be whole numbers from −10 to 10.
   - fermat-search: `start` ([x, y, z, n]). maxValue runs from 5 to 100 and n from 2 to 5.
3. **Diagonal digits** flip to 5, or to 4 where the diagonal has a 5. They never become 0 or 9, so the new number can't equal a listed one written another way (0.0999… = 0.1). A generated list comes from a fixed seed, so a figure never changes.
4. **The elliptic-curve view** defaults to x from −3 to 4 and y from −7 to 7. The point search covers x = p/d² with d ≤ 4, which is every rational point with those denominators, in exact BigInt arithmetic. When no pair of visible points adds up to a point inside the view, "Add two points for me" is disabled and the status says why.
5. **The fermat-search figure** shows 6³ + 8³ against 9³ (off by 1), the Fermat moment. The interactive mode starts on 3, 4, 5 with n = 2. A near miss tips the beam at least 1.5°, so it never looks level. "As close as whole numbers get" appears only for a gap of 1.
6. **No gallery page is committed.** Five widget sessions would each have added one. #75's `/visuals.html` already previews figures.

## Evidence

- **Maths (unit tests):**
  - add-one gives n + 1 for all 256 inputs up to 8 bits.
  - copy turns 1ⁿ into 1ⁿ_1ⁿ for n = 1 to 4.
  - The 2-state busy beaver halts after 6 steps with 1111 on the tape.
  - bernoulli-steps gives B₂ to B₁₂: 1/6, −1/30, 1/42, −1/30, 5/66, −691/2730.
  - 2·(3, 5) on y² = x³ − 2 is (129/100, −383/1000), and 3·(3, 5) is (164323/29241, −66234835/5000211). Both are on the curve.
  - Every sum of found points lies on the curve, checked on 7 curves.
  - There are 52 Pythagorean triples with z ≤ 100, and no solution for n = 3, 4 or 5 up to 100.
  - The cube gaps of exactly 1 up to 150 are (6, 8, 9), (9, 10, 12), (64, 94, 103), (71, 138, 144) and (73, 144, 150).
  - The flipped diagonal differs from every row for 98 random lists.
- **Interaction (component tests):** tap, keyboard and button paths; `onInteract` called once; figure mode has no buttons or sliders; validate accepts and rejects params.
- **The tests catch breakage.** Each of these deliberate breaks failed the suite:
  - binary flip returning the same symbol;
  - the busy beaver's B-blank rule moving right;
  - the Bernoulli denominator product one factor short;
  - the chord formula's sign;
  - dropping the gcd(p, d) = 1 check;
  - `<=` in place of `===` for triples;
  - `onInteract` without its once-guard.
- **Browser:** taps on the phone run, a keyboard run (Tab, arrows, Enter and digits on the diagonal row and the curve points, arrows on a range input), and `onInteract` fired once per widget. In #75's frame every figure's svg is exactly the frame's size (447x298 on the laptop).
- **`npm run verify`:** pass, 710 tests, on origin/main at 8ee65e2 (#78).
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: L. About 1,800 TypeScript and 840 CSS lines in four new folders, 10 lines in the registry, and 490 test lines.

## Review

One round with `hg:code-reviewer` (Codex), MATERIAL_FINDINGS true. All findings are fixed, each with a test:

- **Fixed:** "Closest z" forced z > y, so x = 1, y = 10, n = 3 gave 11 instead of 10. Only the near-miss search keeps z > y now.
- **Fixed:** "As close as whole numbers get" showed for gaps up to zⁿ/1000. It now shows only for a gap of 1.
- **Fixed:** "Add two points for me" silently did nothing on curves where no visible pair adds up inside the view. It is now disabled, with a reason.
- **Fixed:** the diagonal status said "rows" but counted diagonal places. It now says "N of n diagonal places changed".
- **Fixed:** the sum marker blocked taps on the point under it.
- **Fixed:** `view` was unbounded, which could hang the point search. It is now capped at ±50.
- **Answered:** the request for a record of deliberate breaks. See Evidence.

## Known limits and follow-ups

- No content uses these widgets yet. Content sessions #69 to #73 choose places and params.
- Tap hotspots on these figures are placed by eye. The drawing sits centred in its 3:2 box, so percentages stay stable at every size.
- Fraunces has no subscript glyphs, so the SVG draws subscripts as lowered small text.

## Rollback

Revert the merge commit. Nothing else depends on these widgets yet.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
