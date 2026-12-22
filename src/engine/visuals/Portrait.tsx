import { useId } from 'react'
import { textWidth } from './fit'

export interface PortraitProps {
  name: string
  years?: string
}

/** Leaves of a laurel sprig along the medallion's rim, from angle `from` to `to` (degrees, 90 is straight down). */
function laurel(from: number, to: number) {
  const leaves: { x: number; y: number; angle: number }[] = []
  const count = 9
  for (let i = 0; i < count; i++) {
    const t = (from + ((to - from) * i) / (count - 1)) * (Math.PI / 180)
    // Leaves alternate either side of the stem.
    const out = i % 2 ? 6 : -6
    const x = 300 + (120 + out) * Math.cos(t)
    const y = 160 + (144 + out) * Math.sin(t)
    // The rim's direction here, and each leaf turned off it, alternately in and out.
    const tangent = (Math.atan2(144 * Math.cos(t), -120 * Math.sin(t)) * 180) / Math.PI
    leaves.push({ x, y, angle: tangent + (i % 2 ? 32 : -32) * Math.sign(to - from) })
  }
  return leaves
}

// Clear of the name plate at the bottom.
/** A generic bust in profile, facing left as on a medal: no one's likeness. */
const BUST =
  'M332 214 C 334 200, 336 192, 340 184 C 354 164, 356 118, 332 94 C 314 76, 278 74, 262 92 C 254 102, 252 114, 254 124 ' +
  'L 250 132 L 241 150 C 240 153, 244 155, 251 156 C 252 160, 250 163, 251 166 L 249 170 C 250 172, 252 173, 252 175 ' +
  'C 250 183, 256 190, 268 192 C 280 194, 284 201, 284 212 L 284 222 C 232 236, 188 262, 176 320 L 424 320 C 414 264, 376 232, 332 214 Z'

const PLATE_WIDTH = 300

/** Capitals spaced 0.08 em apart, in em, a little over Fraunces semibold's width. */
const capitalsWidth = (text: string) => (textWidth(text) + 0.08 * text.length) * 1.1

/**
 * The name in capitals, as large as fits the plate: on one line, or on two
 * (split at the space nearest the middle) when one line would be set small.
 */
function plateName(name: string, withYears: boolean): { rows: { text: string; y: number }[]; size: number } {
  const upper = name.toUpperCase()
  const one = Math.min(28, PLATE_WIDTH / capitalsWidth(upper))
  const spaces = [...upper.matchAll(/ /g)].map((m) => m.index)
  if (one >= 20 || spaces.length === 0) return { rows: [{ text: upper, y: withYears ? 341 : 354 }], size: one }
  const at = spaces.reduce((best, i) => (Math.abs(i - upper.length / 2) < Math.abs(best - upper.length / 2) ? i : best))
  const [first, second] = [upper.slice(0, at), upper.slice(at + 1)]
  const size = Math.min(22, PLATE_WIDTH / Math.max(capitalsWidth(first), capitalsWidth(second)))
  return withYears
    ? { rows: [{ text: first, y: 331 }, { text: second, y: 331 + size * 1.02 }], size }
    : { rows: [{ text: first, y: 340 }, { text: second, y: 340 + size * 1.1 }], size }
}

const LEAVES = [...laurel(112, 196), ...laurel(68, -16)]

/** A sprig's stem along the rim, from angle `from` to `to` in degrees. */
function stem(from: number, to: number) {
  const points = Array.from({ length: 13 }, (_, i) => {
    const t = (from + ((to - from) * i) / 12) * (Math.PI / 180)
    return `${(300 + 120 * Math.cos(t)).toFixed(1)} ${(160 + 144 * Math.sin(t)).toFixed(1)}`
  })
  return `M${points.join(' L')}`
}

const STEMS = `${stem(108, 192)} ${stem(72, -12)}`

/**
 * An engraved medallion: an oval frame round a generic ink silhouette (not a
 * likeness), on a hatched ground, with laurel sprigs and a name plate.
 */
export function Portrait({ name, years }: PortraitProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const { rows, size } = plateName(name, Boolean(years))
  const yearsSize = Math.min(19, PLATE_WIDTH / textWidth(years ?? ''))
  return (
    <svg viewBox="0 0 600 400" aria-hidden="true">
      <defs>
        <pattern id={`${id}-hatch`} width={5} height={5} patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
          <path className="visual__hatch" d="M0 0 V5" />
        </pattern>
        <clipPath id={`${id}-oval`}>
          <ellipse cx={300} cy={160} rx={92} ry={116} />
        </clipPath>
      </defs>
      <ellipse className="visual__shadow" cx={300} cy={160} rx={106} ry={130} transform="translate(3 5)" />
      <path className="visual__stem" d={STEMS} />
      {LEAVES.map((leaf, i) => (
        <ellipse key={i} className="visual__leaf-sprig" cx={leaf.x.toFixed(1)} cy={leaf.y.toFixed(1)} rx={9} ry={3.6} transform={`rotate(${leaf.angle.toFixed(1)} ${leaf.x.toFixed(1)} ${leaf.y.toFixed(1)})`} />
      ))}
      <ellipse className="visual__medallion" cx={300} cy={160} rx={106} ry={130} />
      <ellipse className="visual__medallion-ring" cx={300} cy={160} rx={98} ry={122} />
      <g clipPath={`url(#${id}-oval)`}>
        <rect x={200} y={40} width={200} height={240} fill={`url(#${id}-hatch)`} />
        <path className="visual__silhouette" d={BUST} />
        <path className="visual__engraving" d="M296 84 C 322 90, 340 108, 344 134 M286 92 C 310 98, 326 114, 330 138 M228 288 C 238 262, 258 246, 284 238 M372 288 C 362 262, 344 248, 324 240" />
      </g>
      <ellipse className="visual__medallion-edge" cx={300} cy={160} rx={92} ry={116} />
      <path className="visual__plate" d="M144 304 H456 Q456 318 470 318 V372 Q456 372 456 386 H144 Q144 372 130 372 V318 Q144 318 144 304 Z" />
      <rect className="visual__plate-rule" x={140} y={312} width={320} height={66} rx={2} />
      {rows.map((row) => (
        <text key={row.text} className="visual__plate-name" x={300} y={row.y.toFixed(1)} fontSize={size.toFixed(1)} textAnchor="middle">
          {row.text}
        </text>
      ))}
      {years && (
        <text className="visual__plate-years" x={300} y={rows.length > 1 ? 376 : 368} fontSize={(rows.length > 1 ? Math.min(yearsSize, 17) : yearsSize).toFixed(1)} textAnchor="middle">
          {years}
        </text>
      )}
    </svg>
  )
}
