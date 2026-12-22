import type { ReactNode } from 'react'
import {
  bernoulliNumbers,
  fibonacciSquares,
  formatFraction,
  isPrime,
  nonzeroBernoulliIndexes,
  partitionsOf,
  pascalRows,
  primes,
  type SequenceKind,
} from './sequences'

/** Every picture is WIDTH wide; its height depends on the sequence and on the widget's terms, never on the step. */
export const WIDTH = 320
const MARGIN = 12

export interface Picture {
  height: number
  content: ReactNode
  /** What the picture shows, for screen readers. */
  description: string
}

const SUBSCRIPT = '₀₁₂₃₄₅₆₇₈₉'
const subscript = (n: number) => [...String(n)].map((digit) => SUBSCRIPT[Number(digit)]).join('')

/** The picture after `shown` of `terms` terms. */
export function picture(kind: SequenceKind, shown: number, terms: number): Picture {
  switch (kind) {
    case 'fibonacci':
      return fibonacciPicture(shown)
    case 'pascal':
      return pascalPicture(shown, terms)
    case 'partitions':
      return partitionsPicture(shown)
    case 'bernoulli':
      return bernoulliPicture(shown, terms)
    case 'primes':
      return primesPicture(shown, terms)
  }
}

/** The squares of the sequence in a spiral, with a quarter circle through each. */
function fibonacciPicture(shown: number): Picture {
  const height = 200
  const squares = fibonacciSquares(shown)
  const minX = Math.min(...squares.map((s) => s.x))
  const minY = Math.min(...squares.map((s) => s.y))
  const maxX = Math.max(...squares.map((s) => s.x + s.size))
  const maxY = Math.max(...squares.map((s) => s.y + s.size))
  const scale = Math.min((WIDTH - 2 * MARGIN) / (maxX - minX), (height - 2 * MARGIN) / (maxY - minY))
  const offsetX = (WIDTH - (maxX - minX) * scale) / 2 - minX * scale
  const offsetY = (height - (maxY - minY) * scale) / 2 - minY * scale
  const at = (x: number, y: number) => [offsetX + x * scale, offsetY + y * scale] as const
  return {
    height,
    description: `Squares with sides ${squares.map((s) => s.size).join(', ')}, laid in a spiral`,
    content: (
      <g className="sequence-grower__fibonacci">
        {squares.map((square, i) => {
          const [x, y] = at(square.x, square.y)
          const side = square.size * scale
          const newest = i === squares.length - 1
          return (
            <g key={i} className="sequence-grower__square" data-newest={newest ? 'true' : undefined}>
              <rect x={x} y={y} width={side} height={side} />
              {side >= 16 && (
                <text x={x + side / 2} y={y + side / 2} style={{ fontSize: Math.min(side * 0.36, 30) }}>
                  {square.size}
                </text>
              )}
            </g>
          )
        })}
        {squares.map((square, i) => {
          const [x1, y1] = at(...square.arc.from)
          const [x2, y2] = at(...square.arc.to)
          const r = square.size * scale
          return (
            <path
              key={i}
              className="sequence-grower__spiral"
              data-newest={i === squares.length - 1 ? 'true' : undefined}
              d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`}
            />
          )
        })}
      </g>
    ),
  }
}

/** The triangle, one row per term; rows still to come are faint outlines. */
function pascalPicture(shown: number, terms: number): Picture {
  const rows = pascalRows(terms)
  const cell = Math.min((WIDTH - 2 * MARGIN) / terms, 34)
  const rowHeight = cell * 0.9
  const height = Math.ceil(2 * MARGIN + (terms - 1) * rowHeight + cell)
  const centre = (r: number, k: number) => [WIDTH / 2 + (k - r / 2) * cell, MARGIN + cell / 2 + r * rowHeight] as const
  const newest = shown - 1
  return {
    height,
    description: `Triangle of numbers, rows 0 to ${newest}: ${rows
      .slice(0, shown)
      .map((row) => row.join(' '))
      .join('; ')}`,
    content: (
      <g className="sequence-grower__pascal">
        {newest > 0 &&
          rows[newest].map((_, k) =>
            [k - 1, k]
              .filter((parent) => parent >= 0 && parent < newest)
              .map((parent) => {
                const [x1, y1] = centre(newest - 1, parent)
                const [x2, y2] = centre(newest, k)
                return <line key={`${k}-${parent}`} className="sequence-grower__link" x1={x1} y1={y1} x2={x2} y2={y2} />
              }),
          )}
        {rows.map((row, r) =>
          row.map((value, k) => {
            const [x, y] = centre(r, k)
            const state = r < newest ? 'done' : r === newest ? 'newest' : 'later'
            const digits = String(value).length
            return (
              <g key={`${r}-${k}`} className="sequence-grower__cell" data-state={state}>
                <circle cx={x} cy={y} r={cell * 0.45} />
                {state !== 'later' && (
                  <text x={x} y={y} style={{ fontSize: Math.min(cell * 0.42, (cell * 0.95) / (digits * 0.62)) }}>
                    {value}
                  </text>
                )}
              </g>
            )
          }),
        )}
      </g>
    ),
  }
}

/** One dot diagram per way of writing n: a row of dots per part, largest first. */
function partitionsPicture(n: number): Picture {
  const height = 220
  const ways = partitionsOf(n)
  const labelled = ways.length <= 7
  // Pick the number of columns that gives the biggest dots.
  let best = { columns: 1, dot: 0 }
  for (let columns = 1; columns <= ways.length; columns++) {
    const rows = Math.ceil(ways.length / columns)
    const dot = Math.min(
      (WIDTH - 2 * MARGIN) / (columns * (n + 1)),
      (height - 2 * MARGIN) / (rows * (n + 1 + (labelled ? 1.6 : 0))),
      18,
    )
    if (dot > best.dot) best = { columns, dot }
  }
  const { columns, dot } = best
  const rows = Math.ceil(ways.length / columns)
  const boxW = (n + 1) * dot
  const boxH = (n + 1 + (labelled ? 1.6 : 0)) * dot
  const startX = (WIDTH - columns * boxW) / 2
  const startY = (height - rows * boxH) / 2
  return {
    height,
    description: `The ${ways.length} ways to write ${n}: ${ways.map((parts) => parts.join(' + ')).join(', ')}`,
    content: (
      <g className="sequence-grower__partitions">
        {ways.map((parts, i) => {
          const left = startX + (i % columns) * boxW + dot
          const top = startY + Math.floor(i / columns) * boxH + dot * 0.9
          const width = parts[0] * dot
          return (
            <g key={parts.join('+')} className="sequence-grower__diagram" style={{ animationDelay: `${Math.min(i * 30, 600)}ms` }}>
              {parts.map((part, row) =>
                Array.from({ length: part }, (_, col) => (
                  <circle
                    key={`${row}-${col}`}
                    cx={left + col * dot}
                    cy={top + row * dot}
                    r={dot * 0.34}
                  />
                )),
              )}
              {labelled && (
                <text x={left - dot / 2 + width / 2} y={top - dot * 0.9 + boxH - dot * 0.8} style={{ fontSize: Math.min(dot * 0.9, 12) }}>
                  {parts.join('+')}
                </text>
              )}
            </g>
          )
        })}
      </g>
    ),
  }
}

/** A tile per number, as a stacked fraction; tiles still to come are blank. */
function bernoulliPicture(shown: number, terms: number): Picture {
  const columns = 3
  const gap = 8
  const tileW = (WIDTH - 2 * MARGIN - (columns - 1) * gap) / columns
  const tileH = 60
  const rowsCount = Math.ceil(terms / columns)
  const height = 2 * MARGIN + rowsCount * tileH + (rowsCount - 1) * gap
  const indexes = nonzeroBernoulliIndexes(terms)
  const values = bernoulliNumbers(indexes[indexes.length - 1])
  return {
    height,
    description: indexes
      .slice(0, shown)
      .map((index) => `B${index} = ${formatFraction(values[index])}`)
      .join(', '),
    content: (
      <g className="sequence-grower__bernoulli">
        {indexes.map((index, i) => {
          const x = MARGIN + (i % columns) * (tileW + gap)
          const y = MARGIN + Math.floor(i / columns) * (tileH + gap)
          const state = i < shown - 1 ? 'done' : i === shown - 1 ? 'newest' : 'later'
          const { num, den } = values[index]
          const top = formatFraction({ num, den: 1n })
          return (
            <g key={index} className="sequence-grower__tile" data-state={state}>
              <rect x={x} y={y} width={tileW} height={tileH} rx="6" />
              <text className="sequence-grower__tile-name" x={x + 8} y={y + 14}>
                B{subscript(index)}
              </text>
              {state === 'later' ? (
                <text className="sequence-grower__tile-value" x={x + tileW / 2} y={y + tileH / 2 + 4}>
                  ?
                </text>
              ) : den === 1n ? (
                <text className="sequence-grower__tile-value" x={x + tileW / 2} y={y + tileH / 2 + 4}>
                  {top}
                </text>
              ) : (
                <>
                  <text className="sequence-grower__tile-value" data-small="true" x={x + tileW / 2} y={y + tileH / 2 - 5}>
                    {top}
                  </text>
                  <line className="sequence-grower__bar" x1={x + tileW / 2 - 22} x2={x + tileW / 2 + 22} y1={y + tileH / 2 + 4} y2={y + tileH / 2 + 4} />
                  <text className="sequence-grower__tile-value" data-small="true" x={x + tileW / 2} y={y + tileH / 2 + 15}>
                    {den.toString()}
                  </text>
                </>
              )}
            </g>
          )
        })}
      </g>
    ),
  }
}

/** The numbers in rows of ten: primes found so far are circled, other numbers passed are struck out. */
function primesPicture(shown: number, terms: number): Picture {
  const all = primes(terms)
  const last = all[shown - 1]
  const cell = (WIDTH - 2 * MARGIN) / 10
  const rowsCount = Math.ceil(all[all.length - 1] / 10)
  const height = Math.ceil(2 * MARGIN + rowsCount * cell)
  return {
    height,
    description: `Numbers 1 to ${rowsCount * 10} in rows of ten; the primes up to ${last} are circled: ${all.slice(0, shown).join(', ')}`,
    content: (
      <g className="sequence-grower__primes">
        {Array.from({ length: rowsCount * 10 }, (_, i) => {
          const value = i + 1
          const x = MARGIN + (i % 10) * cell + cell / 2
          const y = MARGIN + Math.floor(i / 10) * cell + cell / 2
          const state = value > last ? 'later' : value === last ? 'newest' : isPrime(value) ? 'prime' : 'struck'
          return (
            <g key={value} className="sequence-grower__number" data-state={state}>
              {(state === 'prime' || state === 'newest') && <circle cx={x} cy={y} r={cell * 0.42} />}
              <text x={x} y={y}>
                {value}
              </text>
              {state === 'struck' && <line x1={x - cell * 0.3} y1={y + cell * 0.22} x2={x + cell * 0.3} y2={y - cell * 0.22} />}
            </g>
          )
        })}
      </g>
    ),
  }
}
