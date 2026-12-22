## Summary

Closes #66. Three widgets from the game cards catalogue, each in its own folder under `src/engine/explorables/`, each with an interactive mode for the Try it step, a figure mode for story beats and tap questions, a `validate(params)`, and tests for the maths and the interaction. Each is one line in the registry.

- **angle-sum**: drag a triangle's corners on flat paper, a hyperbolic (Poincaré) disc or a sphere. The angles are measured exactly and add up to 180° on paper, less on the disc and more on the sphere. Buttons switch surfaces and show each surface's current sum, so the comparison stays on screen.
- **constructible-polygons**: slide n (or tap a highlight) and see the regular n-gon in its compass circle. It is solid with compass marks when it can be built with ruler and compass, and dashed when it can't. The verdict comes from the factorisation, with one line per factor saying why.
- **symmetry-shuffle**: turn and flip a triangle or a square, or apply ζ → ζᵏ to the roots of xⁿ = 1. Each sequence of moves is named as the single move it equals, and a row of cells fills in as arrangements are found. Once all are found, it says that combining moves never makes a new one.

Rebased on #74 (card flow), #75 (visuals) and #76 (question types).

**What changes**

- `src/engine/explorables/angle-sum/`: `geometry.ts` holds the maths. On the disc, a Möbius map moves a corner to the centre, where the sides are straight, and the angle is measured there. On the sphere it uses tangent vectors. Sides are drawn as arcs that meet the rim at right angles, or as great circles. Degrees are rounded by largest remainder, so the shown angles always add up to the shown total. The component, its CSS and tests sit beside it.
- `src/engine/explorables/constructible-polygons/`: `maths.ts` does the factorisation, the Fermat prime test, the verdict and the reasons.
- `src/engine/explorables/symmetry-shuffle/`: `group.ts` builds the dihedral groups of the triangle (6) and the square (8) and the moves on the roots of xⁿ = 1, all as permutations, with names.
- `src/engine/explorables/index.ts`: three registry lines.
- `src/engine/visuals/Visual.css` (one line, owned by #62): the figure cell in a beat's frame gets `grid-template: 100% / 100%`, so a widget can take `height: 100%`. Without it, a square figure overflowed the 3:2 frame on phones.

**Interaction, for every widget**

- **Keyboard:** angle-sum corners are focusable, and arrow keys move them (Shift for bigger steps). The sides slider is a real range input with − and + buttons. Every move in symmetry-shuffle is a button.
- **Touch:** corners drag with pointer events. `touch-action: none` is set on the handles only, so the card still scrolls. Players who can't drag can pick a corner (A, B or C) and nudge it with four arrow buttons.
- `onInteract` fires once, on the first real change.
- A polite live region, debounced, reads the new values: each angle and the sum, the verdict for n, the move a sequence equals and the count found.
- Animations are short CSS transitions, turned off by the global reduced-motion rule. The computed token transition is 0.01ms under reduced motion and 0.42s otherwise.
- **Figure mode** draws on a 3:2 viewBox. It fills a story beat's or a tap question's 3:2 frame exactly, so a hotspot's x and y percentages map straight onto the drawing. It has no controls and is the same on every render.

## Params (the catalogue's, plus optional ones)

| Kind | Params | Checked by validate |
|---|---|---|
| `angle-sum` | `surfaces` | non-empty, each of `flat`, `hyperbolic`, `sphere` at most once |
| `constructible-polygons` | `maxN`, `highlight?` | maxN a whole number from 4 to 1000; highlight 1 to 4 different whole numbers from 3 to maxN |
| `symmetry-shuffle` | `shape`, **`n?`** (new, optional) | shape `triangle`, `square` or `roots-of-unity`; n from 3 to 12, only for roots (default 5) |

For tap questions: the figure's viewBox is its drawing grown to 3:2 about its centre. A point (px, py) in the drawing is at x = (px − x₀)/W and y = (py − y₀)/H of the frame, where x₀, y₀, W and H come from the svg's viewBox.

## Screenshots

At 1280x800 and 390x844, headless Chrome. Widgets on their own are shown in a card-sized panel on a local, uncommitted gallery page. In-card shots use explorables, beats and a tap question **added to the Ancient level locally, for the screenshots only**: their titles and texts read "(local screenshot …)". This PR ships no content.

| Widget | Interactive | Figure |
|---|---|---|
| angle-sum, laptop | ![laptop-angle-sum-interactive](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/laptop-angle-sum-interactive.png?raw=true) | ![laptop-angle-sum-figure](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/laptop-angle-sum-figure.png?raw=true) |
| angle-sum, phone | ![phone-angle-sum-interactive](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/phone-angle-sum-interactive.png?raw=true) | ![phone-angle-sum-figure](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/phone-angle-sum-figure.png?raw=true) |
| constructible-polygons, laptop | ![laptop-constructible-polygons-interactive](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/laptop-constructible-polygons-interactive.png?raw=true) | ![laptop-constructible-polygons-figure](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/laptop-constructible-polygons-figure.png?raw=true) |
| constructible-polygons, phone | ![phone-constructible-polygons-interactive](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/phone-constructible-polygons-interactive.png?raw=true) | ![phone-constructible-polygons-figure](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/phone-constructible-polygons-figure.png?raw=true) |
| symmetry-shuffle, laptop | ![laptop-symmetry-shuffle-interactive](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/laptop-symmetry-shuffle-interactive.png?raw=true) | ![laptop-symmetry-shuffle-figure](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/laptop-symmetry-shuffle-figure.png?raw=true) |
| symmetry-shuffle, phone | ![phone-symmetry-shuffle-interactive](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/phone-symmetry-shuffle-interactive.png?raw=true) | ![phone-symmetry-shuffle-figure](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/phone-symmetry-shuffle-figure.png?raw=true) |

| In the card | Laptop | Phone |
|---|---|---|
| Try it | ![card-laptop-angle-sum](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/card-laptop-angle-sum.png?raw=true) | ![card-phone-constructible-polygons](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/card-phone-constructible-polygons.png?raw=true) |
| Try it, after a move | ![card-laptop-symmetry-shuffle](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/card-laptop-symmetry-shuffle.png?raw=true) | |
| Figure in a story beat | ![card-laptop-story-figure](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/card-laptop-story-figure.png?raw=true) | ![card-phone-story-figure](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/card-phone-story-figure.png?raw=true) |
| Figure in a tap question | ![card-laptop-tap-angle-sum](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/card-laptop-tap-angle-sum.png?raw=true) | ![card-phone-tap-symmetry](https://github.com/francisbrero/world-maths/blob/SHA/docs/dev/completed/issue-66/evidence/card-phone-tap-symmetry.png?raw=true) |

## Decisions I made (change any)

1. **angle-sum shows one surface at a time.** Buttons switch between surfaces and show each one's current sum. Each surface keeps its own triangle. Two live drawings side by side don't fit a 448px panel.
2. **The readout uses whole degrees that add up.** Each shown angle is its own floor or ceiling. Flat paper says "exactly 180°". The disc and the sphere say how many degrees less or more than 180°.
3. **angle-sum refuses some moves.** A move that brings two corners together or opens any angle to 170° or more is ignored. Three corners on one line would read 0° + 0° + 180°.
4. **Roots of unity means the algebraic group.** `roots-of-unity` shows the roots of xⁿ = 1 and the moves ζ → ζᵏ for k sharing no factor with n. These are the swaps that keep every equation between the roots true. For n = 5 there are 4 moves, and ζ → ζ⁴ is the mirror image. The triangle and the square already cover turns and flips, and the catalogue places this widget at Paris (Galois). It adds an optional `n`.
5. **constructible-polygons limits.** maxN runs from 4 to 1000, because with 3 there is nothing to slide and the takeaway would never show. highlight takes at most 4 numbers, because the figure draws one polygon per highlight. With no highlight, the figure draws 5, 7 and 17.
6. **No people named.** The rule is stated without names, and "Fermat prime" and "Poincaré disc" appear only as the names of the maths (REVIEW.md 1).
7. **No committed gallery page.** It would conflict with the other widget sessions. I used a local one for the screenshots.
8. **One line in `visuals/Visual.css`** (see What changes).

## Evidence

- **Maths, checked against independent formulas:**
  - **Hyperbolic disc:** equilateral triangles match cot(α/2) = √3·cosh R. A right triangle matches tan A = tanh a / sinh b. Angles stay the same when the disc moves the triangle, and the sides are true geodesics.
  - **Sphere:** the octant triangle gives 270°. The excess over 180° matches the solid-angle formula (Girard).
  - **constructible-polygons:** agrees with "φ(n) is a power of 2" for every n up to 1000, and with the known list up to 100. The Fermat primes found below 70,000 are 3, 5, 17, 257 and 65537.
  - **symmetry-shuffle:** every group is closed, with an identity and an undo for every move, and the buttons reach every element. Every move preserves distances and reflects across the axis it is named for. The roots moves keep products.
- **Interaction:** component tests cover both modes, validate, keyboard and buttons, onInteract once, the live text and the found count.
- **Checked in Chrome:**
  - Tab to a corner and the arrow keys move it, with a focus ring.
  - A CDP touch drag moves a corner without scrolling the page.
  - The range input takes the arrow keys and End.
  - The reduced-motion setting turns the transition off.
  - In tap questions, hotspots computed from the viewBox land on corners 1 and 3.
- **The tests catch breakage.** Each of these mutations was run and made tests fail:
  - compose order swapped;
  - the hyperbolic angle measured as on flat paper;
  - a Fermat prime allowed twice;
  - a flip axis with the wrong sign;
  - onInteract unguarded;
  - the collinear or corner-gap guard removed;
  - live text without the angles;
  - a wrong turn-arc sweep.
- **`npm run verify`:** pass, 578 tests, after rebasing on origin/main at 9e423d7.
- No CI in this repo. The local pre-PR gate (`npm run verify`) is the gate.

Size: L. About 1,600 production lines, of which about 720 are CSS, plus about 810 test lines.

## Review

One round with `hg:code-reviewer` (Codex), MATERIAL_FINDINGS true. It found the maths right in all three widgets.

- **Fixed:** corners had no button alternative to dragging. They now have a corner picker and arrow buttons, with a test.
- **Fixed:** three corners on one line read 180° with a "just under 180°" verdict. Such moves are now refused, with tests on all three surfaces.
- **Fixed:** the figure's turn arrow swept 80° under a 120° or 90° label. The sweep is now 360/n, and a test measures it.
- **Fixed:** the live region said nothing when corners moved on flat paper. It now reads each angle.
- **Fixed:** with maxN 3 the takeaway could never show. maxN now starts at 4.
- **Fixed:** a hollow "corners can't meet" test. It is replaced by unit tests that fail with each guard removed.
- **Answered:** no recorded red-on evidence. See the mutations in Evidence.
- **Declined:** consolidating the three "is registered" checks into one shared test. Each widget's own suite checks its own line, which keeps the shared `index.test.tsx` free of conflicts with four parallel widget sessions.

## Known limits and follow-ups

- Content sessions writing tap questions on these figures need hotspot coordinates. The viewBox formula above gives them, but a helper or a doc table may be worth an issue.
- The angle-sum figure with three surfaces is small on phones: each panel's labels are about 8px. Use two surfaces in beats where possible.

## Rollback

Revert the merge commit. Saved progress is not touched.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
