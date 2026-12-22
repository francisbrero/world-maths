import { levels } from '../content/levels'
import type { Visual as VisualData } from '../engine/types'
import { Visual, VISUAL_LIMITS, type VisualPlace } from '../engine/visuals'
import './visuals.css'

interface Sample {
  label: string
  visual: VisualData
  alt: string
  place?: VisualPlace
}

const samples: Sample[] = [
  {
    label: 'artifact · tablet',
    visual: { kind: 'artifact', style: 'tablet', title: 'YBC 7289', lines: ['√2 ≈ 1;24,51,10', '= 1.41421296…'] },
    alt: 'A clay tablet giving the square root of 2 in base 60.',
  },
  {
    label: 'artifact · papyrus',
    visual: { kind: 'artifact', style: 'papyrus', title: 'Problem 50', lines: ['A round field 9 khet across:', 'take away 1/9 of it, which is 1;', '8 remains. 8 × 8 = 64 setat.'] },
    alt: 'A papyrus with the area of a round field worked out.',
  },
  {
    label: 'artifact · scroll',
    visual: { kind: 'artifact', style: 'scroll', title: 'Measurement of a Circle', lines: ['3 + 10/71 < π < 3 + 1/7', 'from polygons of 96 sides'] },
    alt: 'A scroll with bounds on pi.',
  },
  {
    label: 'artifact · codex',
    visual: { kind: 'artifact', style: 'codex', title: 'Al-jabr', lines: ['A square and ten roots', 'equal thirty-nine:', 'x² + 10x = 39, so x = 3'] },
    alt: 'A book page with a square and ten roots equal to thirty-nine.',
  },
  {
    label: 'artifact · letter',
    visual: { kind: 'artifact', style: 'letter', title: 'Monsieur,', lines: ['I see that the truth is', 'the same at Toulouse', 'and at Paris.', '— Pascal to Fermat, 1654'] },
    alt: 'A folded letter from Pascal to Fermat.',
  },
  {
    label: 'artifact · notebook',
    visual: { kind: 'artifact', style: 'notebook', title: '10 July 1796', lines: ['ΕΥΡΗΚΑ!', 'num = Δ + Δ + Δ'] },
    alt: 'A notebook page: every number is a sum of three triangular numbers.',
  },
  {
    label: 'artifact · blackboard',
    visual: { kind: 'artifact', style: 'blackboard', title: 'Pythagoras', lines: ['a² + b² = c²', '3² + 4² = 9 + 16 = 5²'] },
    alt: 'A blackboard with the theorem of Pythagoras.',
  },
  { label: 'portrait', visual: { kind: 'portrait', name: 'Emmy Noether', years: '1882–1935' }, alt: 'An engraved medallion for Emmy Noether.' },
  {
    label: 'formula',
    visual: { kind: 'formula', text: 'x² + 10x = 39', caption: 'A square and ten roots equal thirty-nine.' },
    alt: 'The equation x squared plus 10 x equals 39.',
  },
  {
    label: 'formula · superscripts',
    visual: { kind: 'formula', text: 'xⁿ + yⁿ ≠ zⁿ when n > 2', caption: 'for positive whole numbers x, y and z: proved in 1994' },
    alt: 'Fermat’s Last Theorem.',
  },
  {
    label: 'formula · superscripts in a product',
    visual: { kind: 'formula', text: 'y² = x(x − aⁿ)(x + bⁿ)', caption: 'Frey’s curve, built from a solution of aⁿ + bⁿ = cⁿ' },
    alt: 'Frey’s curve.',
  },
  {
    label: 'quote',
    visual: { kind: 'quote', text: 'A mathematician, like a painter or a poet, is a maker of patterns.', by: "G. H. Hardy, A Mathematician's Apology" },
    alt: 'A quote by G. H. Hardy.',
  },
  ...levels.map((level) => {
    const [first] = level.geographies
    return {
      label: `map-inset · ${level.id}`,
      visual: { kind: 'map-inset' } as const,
      alt: `${first.name} on the map of the era.`,
      place: { mapId: level.map, lat: first.lat, lon: first.lon, name: first.name },
    }
  }),
  { label: 'figure · placeholder', visual: { kind: 'figure', widget: 'polygon-squeeze', params: { minSides: 6, maxSides: 96 } }, alt: 'Polygons squeezing a circle.' },
]

// The longest text validation allows, to check it still fits and reads.
const filler = 'Abcdefghij klmnopqrst uvwxyz 0123456789 '
const text = (length: number, start = '') => (start + filler.repeat(Math.ceil(length / filler.length))).slice(0, length).trimEnd().padEnd(length, '.')
const lines = Array.from({ length: VISUAL_LIMITS.lines }, (_, i) => text(VISUAL_LIMITS.line, String(i + 1)))
const stress: Sample[] = [
  ...(['tablet', 'papyrus', 'scroll', 'codex', 'letter', 'notebook', 'blackboard'] as const).map((style) => ({
    label: `artifact · ${style}, longest`,
    visual: { kind: 'artifact', style, title: text(VISUAL_LIMITS.line, 'Title '), lines } as const,
    alt: style,
  })),
  {
    label: 'portrait, longest',
    visual: { kind: 'portrait', name: 'Muhammad ibn Musa al-Khwarizmi al-Majusi', years: text(VISUAL_LIMITS.years, 'c. 780 – c. 850 ') },
    alt: 'portrait',
  },
  {
    label: 'formula, longest',
    visual: { kind: 'formula', text: '3.14159265358979323846264338327950288419', caption: text(VISUAL_LIMITS.caption) },
    alt: 'formula',
  },
  { label: 'quote, longest', visual: { kind: 'quote', text: text(VISUAL_LIMITS.quote), by: text(VISUAL_LIMITS.caption) }, alt: 'quote' },
]

// A line of only wide capitals at the line limit, in every style: the widest lettering allowed.
const CAPITALS = 'MAXIMUM AND MINIMUM OF MOMENTUMS'
const capitals: Sample[] = (['tablet', 'papyrus', 'scroll', 'codex', 'letter', 'notebook', 'blackboard'] as const).map((style) => ({
  label: `artifact · ${style}, capitals`,
  visual: { kind: 'artifact', style, title: CAPITALS, lines: [CAPITALS, 'and 2ⁿ⁻¹ + x₀ below it'] } as const,
  alt: style,
}))

export function VisualsSheet() {
  const query = new URLSearchParams(location.search)
  const set = query.has('longest') ? stress : query.has('capitals') ? capitals : samples
  return (
    <main className="visuals-sheet">
      <h1>Drawn visuals</h1>
      <div className="visuals-sheet__grid">
        {set.map((sample) => (
          <figure key={sample.label} className="visuals-sheet__item">
            <figcaption>{sample.label}</figcaption>
            <Visual visual={sample.visual} alt={sample.alt} place={sample.place} />
          </figure>
        ))}
      </div>
    </main>
  )
}
