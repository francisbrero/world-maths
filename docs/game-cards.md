# Game cards: the content contract

Shared by every session in the "Game cards" milestone. Engine sessions implement it; content sessions write level files against it. Change it only in a PR that also updates every user of the changed part.

## Card flow

Story → Try it → Challenge.

1. **Story:** 2 to 4 short beats, one per screen, each with a drawn visual. Next/Back buttons, swipe on touch, arrow keys, and dots that show where you are. The key fact (if any) shows on the last beat.
2. **Try it:** one hands-on explorable for the place's breakthrough, with a title, a prompt (what to try) and a takeaway line shown once the player has interacted (or taps "Show me").
3. **Challenge:** the existing flow (two tries, hint, rotation, current question remembered), now with five question types.

A done card still opens on the story. The player can skip ahead with the step tabs at the top of the card (Story · Try it · Challenge).

## Visual style

Everything is drawn in code as SVG in the editorial atlas style: ink lines (`--color-ink`), paper and surface fills, the terracotta accent for the one thing to notice, Fraunces for labels on artifacts. No photos, no external images, no icon fonts. Animations are short and off under `prefers-reduced-motion`.

## Schema additions (src/engine/types.ts)

```ts
type Visual =
  | { kind: 'artifact'; style: 'tablet' | 'papyrus' | 'scroll' | 'codex' | 'letter' | 'notebook' | 'blackboard'; title?: string; lines: string[] }
  | { kind: 'figure'; widget: ExplorableKind; params: Record<string, unknown> }   // an explorable widget drawn in its static figure mode
  | { kind: 'portrait'; name: string; years?: string }                            // engraved medallion: ink silhouette and name plate
  | { kind: 'formula'; text: string; caption?: string }                          // Unicode maths, e.g. "x² + 10x = 39"
  | { kind: 'quote'; text: string; by?: string }
  | { kind: 'map-inset' }                                                         // this place, zoomed on its era map

type Beat = { text: string; visual: Visual; alt: string }   // text at most 50 words; alt describes the visual

type Card = { title: string; date: string; beats: Beat[]; keyFact?: string; history?: string[] }
// beats: 2 to 4. history is the old format: still accepted, shown as plain beats with no visual, so old files keep loading.

type Explorable = { kind: ExplorableKind; params: Record<string, unknown>; title: string; prompt: string; takeaway: string }
// Geography gains: explorable?: Explorable

type QuestionBase = { id: string; prompt: string; hint?: string; explanation?: string }
type ChoiceQuestion   = QuestionBase & { type?: 'choice'; options: string[]; answerIndex: number }                 // today's questions; type may be omitted
type OrderQuestion    = QuestionBase & { type: 'order'; items: string[] }                                         // items in the correct order; shown shuffled; drag or move up/down
type EstimateQuestion = QuestionBase & { type: 'estimate'; min: number; max: number; step: number; answer: number; tolerance: number; unit?: string }  // slider; right if within tolerance
type FillQuestion     = QuestionBase & { type: 'fill'; answer: string; accept?: string[] }                        // short typed answer; trimmed, case-insensitive; numbers compared as numbers
type TapQuestion      = QuestionBase & { type: 'tap'; figure: { widget: ExplorableKind; params: Record<string, unknown> }; hotspots: { id: string; x: number; y: number; r: number; label: string }[]; answerId: string }
// tap: x, y, r in a 0–100 box over the figure; label is the accessible name of each hotspot button
```

How the question types play and what `npm test` checks (src/engine/questions/):

- **order:** at least 3 items, no two the same. Shown shuffled, never already in order.
- **estimate:** `max` above `min`, `max - min` a whole number of steps, `answer` in [min, max] and on a step, `tolerance` 0 or more. The slider starts at the middle step, or at the end farther from the answer when the middle would already be right. Values show the step's decimals, with thousands grouped only when the track reaches 10,000 (so years read 1637). A unit of %, ° and the like sits right after the number; others get a space.
- **fill:** a number is a plain decimal, signed or not, with an optional thousands grouping by commas or spaces ("1,729", "0.5", ".5", "−3"). A fraction ("22/7"), a decimal comma ("0,5") or an exponent is text: list it in `accept` if it should count. A numeric `answer` of 0 or more gets a number pad on phones.
- **tap:** the figure is drawn in the same 3:2 frame as a figure visual in a story beat, and the widget fills it. x is percent of the frame's width and y of its height, from its top left; r is percent of its width (a circle). At least 2 hotspots, ids unique, `answerId` one of them, `r` above 0. Each hotspot is at least 44px across on screen whatever its `r`. `figure.params` must pass the widget's own `validate`.

Every widget kind takes `mode: 'interactive' | 'figure'` and `params`. Figure mode draws a still, representative state with no controls, for beats and tap questions.

### Visuals (src/engine/visuals)

`<Visual visual alt place? />` draws any `Visual` in one 3:2 frame at the card's width, as one image named by the beat's `alt`. A `map-inset` needs `place` (the level's `map` and the geography's `lat`, `lon` and `name`). `validateVisual(value, path, fail)` checks one visual; the level validator calls it on each beat's `visual`. Limits keep the lettering readable on a phone:

- artifact: 1 to 5 `lines`; the `title` and each line at most 32 characters. Write each line as it should break: lines never wrap.
- portrait: `name` at most 40 characters (a long name goes on two lines), `years` at most 24.
- formula: `text` at most 40 characters, `caption` at most 100.
- quote: `text` at most 200 characters, `by` at most 100.

Write superscripts and subscripts as Unicode (x², aⁿ, 2ⁿ⁻¹, x₀): artifacts, formulas, captions and quotes draw each one from its base character, smaller and raised or lowered, in the lettering's own font, so ⁿ matches ². Artifact lettering is sized from widths measured in the browser (an estimate in tests).

To see every kind, run `npm run dev` and open `/visuals.html` (`/visuals.html?longest` for the longest text allowed, `?capitals` for a line of wide capitals in every style).

## Widget catalogue (ExplorableKind)

Each widget lives in `src/engine/explorables/<kind>/` and is registered in `src/engine/explorables/index.ts`. An unknown kind renders a neutral placeholder, never a crash. Params below are the contract; widgets may add optional params.

| Kind | What the player does | Params | Suggested places |
|---|---|---|---|
| `polygon-squeeze` | Slide the number of sides; polygons inside and outside a circle squeeze π between two bounds | `minSides`, `maxSides`, `marks?: number[]` | Syracuse, Kusumapura, Jiankang |
| `fraction-approx` | Pick a denominator; see the best fraction for a target and its error | `target: 'pi' \| 'sqrt2' \| number`, `maxDenominator`, `highlight?: [num, den][]` | Jiankang, Babylon, Madras |
| `unit-circle` | Turn an angle; watch sine as a half-chord and the sine table fill in | `showTable?: boolean`, `stepDegrees?` | Kusumapura, Maragheh |
| `number-bases` | Type or nudge a number; see it in Babylonian wedges, Egyptian, Roman, Hindu–Arabic and binary | `systems: ('babylonian' \| 'egyptian' \| 'roman' \| 'hindu-arabic' \| 'binary')[]`, `start` | Babylon, Thebes, Pisa |
| `graph-walk` | Tap edges to walk a graph; try to cross every edge once; degrees light up | `nodes: {id, x, y, label?, labelSide?}[]`, `edges: [from, to][]`, `backdrop?: 'konigsberg'`, `showDegrees?` (see the widget notes below) | Königsberg |
| `sequence-grower` | Step a sequence forward with a picture per term | `sequence: 'fibonacci' \| 'pascal' \| 'partitions' \| 'bernoulli' \| 'primes'`, `terms` | Pisa, Toulouse, Madras, London, Alexandria |
| `series-sum` | Add terms of an infinite series; watch partial sums close in on a value | `series: 'madhava-pi' \| 'leibniz-pi' \| 'geometric-half' \| 'basel'`, `maxTerms` | Sangamagrama, Paris (Leibniz), Madras |
| `signed-numbers` | Move fortune and debt tokens on a number line through zero | `range: [min, max]`, `operations?: ('add' \| 'subtract' \| 'multiply')[]` | Bhillamala |
| `complete-square` | Drag the rectangles of x² + bx = c into a square to solve it, as al-Khwarizmi did | `b`, `c` (both > 0; the root x must be at least b/10 and b/2 at least x/20, so every piece shows), `stage?: 'start' \| 'moved' \| 'complete'` (figure only, default complete), `accent?: boolean` (figure only, default true; false draws the (b/2)² corner like the rectangles, with nothing in the accent colour, so a tap question can ask for it) | Baghdad, Bologna |
| `log-scale` | Slide two log rulers to multiply by adding lengths | `range: [1, max]` (min must be 1, max up to 1000; the fixed ruler runs to max²), `a?`, `b?` (start values with at most two significant figures, default 2 and 3) | Edinburgh |
| `coordinate-plot` | Drag sliders for a curve's coefficients; optionally shade the area under it | `family: 'line' \| 'parabola' \| 'circle' \| 'cubic'`, `showArea?: boolean`, `coefficients?: number[]` (start values: line m, c; parabola a, b, c; circle h, k, r; cubic a, b, c, d; each on its slider's step), `area?: [from, to]` (multiples of 0.5 within −5 to 5, default [0, 2]). The figure's grid fills the 3:2 frame edge to edge, x from −7.5 to 7.5 and y from −5 to 5, so the point (x, y) is at 50 + 20x/3 percent across and 50 − 10y percent down; the interactive grid stays −5 to 5 | Leiden, Paris (Leibniz), Cambridge (Newton), Bologna |
| `probability-sim` | Roll dice or play out an unfinished game many times; the histogram settles | `game: 'dice-sum' \| 'problem-of-points' \| 'coin-runs'`, `trials?` (per "many" press, default 1000), `dice?: 1 \| 2 \| 3`, `target?`, `score?: [a, b]`, `stake?` (problem-of-points, default first to 3 at 2–1), `flips?` (coin-runs: longest run of one face, default 20) | Toulouse, Moscow |
| `angle-sum` | Drag a triangle's corners on flat paper and on a hyperbolic disc; compare angle sums | `surfaces: ('flat' \| 'hyperbolic' \| 'sphere')[]` | Kazan, Alexandria |
| `constructible-polygons` | Pick n; see whether a regular n-gon can be built with ruler and compass, and why (Fermat primes) | `maxN`, `highlight?: number[]`, `showVerdict?: boolean` (figure only, default true; false drops the ✓/✗ captions and draws every polygon alike, in the same places, for a "which can't be built" tap question) | Göttingen, Alexandria |
| `symmetry-shuffle` | Rotate and flip a shape or swap roots; see which moves combine into a group | `shape: 'triangle' \| 'square' \| 'roots-of-unity'` | Paris (Galois) |
| `diagonal-argument` | Build a new row that differs from every listed row on the diagonal | `rows`, `alphabet: 'binary' \| 'digits'` | Halle, Vienna |
| `turing-machine` | Step a tiny tape machine through a program; edit the input | `program: 'add-one' \| 'copy' \| 'busy-beaver-2' \| 'bernoulli-steps'` | Cambridge (Turing), London, Vienna |
| `elliptic-curve` | Drag a and b for y² = x³ + ax + b; find rational points; add two points | `a`, `b`, `showAddition?: boolean` | Tokyo, Princeton |
| `fermat-search` | Try x, y, z, n; find Pythagorean triples for n = 2 and near misses for n > 2 | `maxValue` | Princeton, Toulouse |
| `unit-fractions` | Split a fraction of a loaf into different unit fractions, against the biggest-piece (greedy) split and the Rhind papyrus's 2/n table; or try the circle rule "take away 1/9 of the diameter and square the rest" | `mode?: 'split' \| 'rhind-circle'`; split: `fractions?: [num, den][]`, `pieces?: number[]`; rhind-circle: `diameter?`, `takeAway?` | Thebes |

## Content rules for each place

- 2 to 4 beats, each at most 50 words, each with a visual and alt text. Use at least two different visual kinds per place.
- One explorable from the catalogue, with a short title, a one-sentence prompt and a one-sentence takeaway that ties back to the breakthrough.
- 10 questions, at least 3 of them not multiple choice, using at least 2 of the new types. Keep the id of any question that stays the same question (saved progress tracks ids); give new questions new ids.
- Facts stay true to docs/content/eras.md and its sources.

## Widget notes: graph-walk, sequence-grower, series-sum, signed-numbers

- **Figure mode** draws one 3:2 SVG, hidden from screen readers (the beat's `alt` or the tap question's hotspot labels say what it shows). It fills the 3:2 figure frame exactly, so a hotspot at (x, y) percent is at the same point of the drawing on every screen.
- **`graph-walk`:** node `x` and `y` run from 0 to 100 across and down the drawing, which is 3:2 in both modes, so a tap hotspot at a node's `x` and `y` sits on that node. Two edges between the same nodes bow apart. Optional per node: `labelSide: 'above' | 'below' | 'left' | 'right'`. In a figure, names sit clear of a 44px tap ring round their dot (6.5 units on a phone), so a tap question's rings never cover them; without `labelSide` a name takes the first of above or below (the nearer edge first), right and left that fits in the drawing and stays off every line and every other dot's ring. In interactive mode names sit close to their dots, above in the top half and below in the bottom half by default. Optional `showDegrees` (on in interactive mode, off in figures). With `backdrop: 'konigsberg'`, put the four pieces of land at north bank (40, 12), south bank (40, 88), the island (35, 50) and the land between the river's arms (80, 50). Edges are called bridges on that backdrop and lines otherwise. At most 12 nodes and 16 edges.
- **`sequence-grower`:** `terms` is how far the player can step; the figure shows all of them. Caps: fibonacci 20, pascal 12 rows, partitions 8 (p(1) to p(8), every partition drawn, in rows as big as fit, largest part first), bernoulli 12 (B₀, B₁, B₂, B₄ … B₂₀, with B₁ = −1/2; the odd ones after B₁ are 0 and skipped), primes 25 (up to 97).
- **`series-sum`:** `madhava-pi` is π = √12 × (1 − 1/(3·3) + 1/(5·3²) − …), and 21 terms give 3.14159265359, the value Madhava gave for π to 11 decimal places (MacTutor); its readout shows 12 decimals so the 11th place can be seen, the other series show 10. `leibniz-pi` is π = 4 − 4/3 + 4/5 − …. `maxTerms` runs from 2 to 2000. The figure shows the first 12 terms.
- **`signed-numbers`:** `range` must run from below zero to above it, at most 40 wide. `operations` defaults to all three. Optional `start` (default 0) and `example: { start, operation, amount }`, the hop the figure draws; by default it starts half way to the right end and adds a debt that lands half way to the left end. The figure writes the example over the line as a caption, e.g. "−3 × 2 = −6".

## Widget notes: unit-fractions

- **split** (the default): `fractions` is 1 to 6 fractions the player can pick, each `[num, den]` with 2 ≤ num < den ≤ 999 (default `[[2, 7]]`; 6/10 stays 6/10, cut in tenths). The player adds unit fractions 1/n, all different and never more than what is left, up to 8 pieces. "Biggest piece that fits" adds the greedy next piece; "The 2/n table" shows the papyrus's split when the fraction is 2/n with n odd from 3 to 101. The figure draws the first fraction with `pieces` (denominators, all different, adding up to at most that fraction; a short sum shows what is left), by default the table's split or else the greedy one. Sums are exact.
- **rhind-circle**: a circle `diameter` across (1 to 99, default 9) and the square on the diameter less 1/`takeAway` of it (2 to 20, default 9), with both areas, how far off the square is, and the π the rule amounts to, 4(k − 1)²/k² (256/81 ≈ 3.1605 for 1/9). The player steps both.

## Widget notes: number-bases figure

- The figure is drawn on a 600 x 400 grid (3:2). Row i of k (0 at the top) is centred at **y = (20 + (i + 0.5) × 360 / k) / 4 %**, with the system's name on the left.
- In a row of m numerals each sits in its own column, c = min(96, 392 / m) units wide, right-aligned: numeral j from the right (0 for the ones) is centred at **x = (576 − (j + 0.5) × c) / 6 %**. Up to four numerals c is 96 (16% of the frame, 57px on a phone); with five it is 78 (47px). Either way a 44px hotspot fits each. Six or more (a long binary row, a number past 99,999) are closer than 44px on a phone, so don't put a hotspot on each of those.
- A numeral is a base-60 digit (an empty place is a dashed gap), an Egyptian sign group, a Roman place, a digit or a bit. Egyptian and Roman rows get one column per power of ten, like the digits, so m and j count powers of ten; a power they write nothing for is an empty column. Example: 1202 in Roman is M, CC, (empty), II, over 1, 2, 0, 2. Past 3999 the Roman row is a single dash in the ones column.
