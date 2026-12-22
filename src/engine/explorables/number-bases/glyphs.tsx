import type { ReactNode } from 'react'
import { digitsIn, egyptianCounts, wedges } from './maths'

/** Glyphs are drawn in a band this tall, in SVG units. */
export const GLYPH_H = 28

export interface Drawn {
  width: number
  node: ReactNode
}

// Babylonian: each base-60 digit is a cluster of ten-wedges (a corner wedge, <)
// and one-wedges (an upright wedge), up to three in a row. An empty place is a gap.
const ONE_W = 9
const TEN_W = 13
const CLUSTER_GAP = 16
const EMPTY_W = 18

function oneWedge(x: number, y: number, h: number, key: number) {
  const head = Math.min(8, h * 0.42)
  return (
    <g key={key}>
      <path d={`M${x} ${y}H${x + ONE_W - 1}L${x + (ONE_W - 1) / 2} ${y + head}Z`} />
      <line x1={x + (ONE_W - 1) / 2} y1={y + head} x2={x + (ONE_W - 1) / 2} y2={y + h} />
    </g>
  )
}

function tenWedge(x: number, y: number, h: number, key: number) {
  const size = Math.min(h, 16)
  const top = y + (h - size) / 2
  const w = TEN_W - 2
  return (
    <path
      key={key}
      d={`M${x + w} ${top}L${x} ${top + size / 2}L${x + w} ${top + size}L${x + w * 0.5} ${top + size / 2}Z`}
    />
  )
}

/** Up to three in a row, rows stacked in the band. */
function stack(count: number, cellW: number, draw: (x: number, y: number, h: number, key: number) => ReactNode, x0: number) {
  const rows = Math.ceil(count / 3)
  const h = rows === 1 ? GLYPH_H : (GLYPH_H - (rows - 1) * 2) / rows
  const items: ReactNode[] = []
  for (let i = 0; i < count; i++) items.push(draw(x0 + (i % 3) * cellW, Math.floor(i / 3) * (h + 2), h, i))
  return { width: Math.min(count, 3) * cellW, items }
}

/** One base-60 digit, drawn from x = 0: its wedges, or a dashed gap for an empty place. */
export function babylonianDigit(digit: number, place: number, x = 0): Drawn {
  if (digit === 0)
    return {
      width: EMPTY_W,
      node: <rect key={`${place}-0`} className="number-bases__empty" x={x} y={4} width={EMPTY_W} height={GLYPH_H - 8} rx={2} />,
    }
  const { tens, units } = wedges(digit)
  const t = stack(tens, TEN_W, tenWedge, 0)
  const u = stack(units, ONE_W + 1, oneWedge, t.width + (tens && units ? 3 : 0))
  return {
    width: t.width + (tens && units ? 3 : 0) + u.width,
    node: (
      <g key={`${place}-${digit}`} className="number-bases__place" transform={`translate(${x} 0)`}>
        {t.items}
        {u.items}
      </g>
    ),
  }
}

export function babylonianGlyphs(n: number): Drawn {
  const digits = digitsIn(n, 60)
  let x = 0
  const clusters: ReactNode[] = []
  digits.forEach((digit, i) => {
    if (i > 0) x += CLUSTER_GAP
    const drawn = babylonianDigit(digit, digits.length - 1 - i, x)
    clusters.push(drawn.node)
    x += drawn.width
  })
  return { width: x, node: <g className="number-bases__wedges">{clusters}</g> }
}

// Egyptian hieroglyphs, each drawn in a box GLYPH_H tall, ones first.
const COIL = (() => {
  const points: string[] = []
  for (let a = 0; a <= 4 * Math.PI; a += 0.3) {
    const r = 0.8 + (a * 7) / (4 * Math.PI)
    points.push(`${(9 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`)
  }
  return `M${points.join('L')}L16 27`
})()

const SIGNS: { width: number; draw: ReactNode }[] = [
  // 1: a stroke
  { width: 5, draw: <path d="M2.5 3V27" /> },
  // 10: a hobble for cattle
  { width: 14, draw: <path d="M2 27V12C2 3 12 3 12 12V27" /> },
  // 100: a coil of rope
  { width: 18, draw: <path d={COIL} /> },
  // 1,000: a lotus on its stem
  {
    width: 16,
    draw: (
      <>
        <path d="M8 27V10M8 20C11 19 14 18 15 14M4 27H12" />
        <path data-fill d="M8 11C3 9 2 4 4 1C6 4 7 6 8 7C9 6 10 4 12 1C14 4 13 9 8 11Z" />
      </>
    ),
  },
  // 10,000: a finger, bent at the tip
  { width: 10, draw: <path d="M3 27V7C3 2 8 2 8 6V10M3 18H6" /> },
  // 100,000: a tadpole
  {
    width: 20,
    draw: (
      <>
        <ellipse data-fill cx="6" cy="21" rx="5" ry="4.5" />
        <path d="M10 19C14 15 13 9 18 4" />
      </>
    ),
  },
  // 1,000,000: a kneeling god with raised arms
  {
    width: 22,
    draw: (
      <>
        <circle data-fill cx="11" cy="7" r="3" />
        <path d="M11 10V19M2 2C3 9 6 13 11 13C16 13 19 9 20 2M11 19L6 27H15" />
      </>
    ),
  },
]

const SIGN_GAP = 3
const GROUP_GAP = 9

/** So many of one Egyptian sign (count 1 to 9), drawn from x = 0. */
export function egyptianGroup(power: number, count: number, x = 0): Drawn {
  const sign = SIGNS[power]
  // Up to four in a row; five or more in two rows at half size, the longer row on top.
  const scale = count > 4 ? 0.5 : 1
  const rows = count > 4 ? [Math.ceil(count / 2), Math.floor(count / 2)] : [count]
  const step = (sign.width + SIGN_GAP) * scale
  const items: ReactNode[] = []
  rows.forEach((inRow, r) => {
    for (let i = 0; i < inRow; i++)
      items.push(
        <g key={`${r}-${i}`} transform={`translate(${(i * step).toFixed(2)} ${r * GLYPH_H * scale}) scale(${scale})`}>
          {sign.draw}
        </g>,
      )
  })
  return {
    width: rows[0] * step - SIGN_GAP * scale,
    node: (
      <g key={`${power}-${count}`} className="number-bases__place" transform={`translate(${x.toFixed(2)} 0)`}>
        {items}
      </g>
    ),
  }
}

export function egyptianGlyphs(n: number): Drawn {
  const counts = egyptianCounts(n)
  let x = 0
  const groups: ReactNode[] = []
  for (let power = counts.length - 1; power >= 0; power--) {
    const count = counts[power]
    if (!count) continue
    if (groups.length) x += GROUP_GAP
    const drawn = egyptianGroup(power, count, x)
    groups.push(drawn.node)
    x += drawn.width
  }
  return { width: x, node: <g className="number-bases__hieroglyphs">{groups}</g> }
}
