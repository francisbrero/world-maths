import { useRef, useState, type KeyboardEvent } from 'react'
import { Button } from '../../ui'
import type { ExplorableProps } from '../types'
import { differences, diagonal, flipDiagonal, makeRows, NEW_ROW_SYMBOLS, rowsFromStrings, stepSymbol, SYMBOLS, type Alphabet } from './diagonal'
import './DiagonalArgument.css'
import { validate } from './validate'

const CELL = 40
const HEADER = 24
const LABEL = 40
const GAP = 22

/** Why digits leave out 0 and 9 (see NEW_ROW_SYMBOLS). */
const NO_0_OR_9 = '0 and 9 are left out, because 0.1999… and 0.2 are the same number.'

/** Figure mode draws in a 3:2 box (a story beat's frame), the drawing centred in it, so the svg fills the frame exactly. */
function figureBox(width: number, height: number): string {
  const w = Math.max(width, height * 1.5)
  const h = w / 1.5
  return `${(width - w) / 2} ${(height - h) / 2} ${w} ${h}`
}

/** The rows to list; missing or bad `rows` (see validate) fall back to 6 generated rows, so the widget never crashes. */
function initialRows(params: Record<string, unknown>, alphabet: Alphabet): string[][] {
  const { rows } = params
  if (validate({ rows, alphabet }) !== null) return makeRows(6, alphabet)
  if (Array.isArray(rows)) return rowsFromStrings(rows as string[])
  return makeRows(rows as number, alphabet)
}

/** List some rows, mark the diagonal, and build a new row that differs from row i at place i. */
export function DiagonalArgument({ params, mode, onInteract }: ExplorableProps) {
  const alphabet: Alphabet = params.alphabet === 'digits' ? 'digits' : 'binary'
  const [rows, setRows] = useState(() => initialRows(params, alphabet))
  const [seed, setSeed] = useState(1)
  const n = rows.length
  const interactive = mode === 'interactive'
  const [built, setBuilt] = useState<(string | null)[]>(() => (interactive ? Array(n).fill(null) : flipDiagonal(rows, alphabet)))
  /** Set when the player types a symbol the new row can't use; cleared by the next change. */
  const [refused, setRefused] = useState(false)
  const interacted = useRef(false)
  const slots = useRef<(SVGGElement | null)[]>([])

  function touch() {
    if (interacted.current) return
    interacted.current = true
    onInteract?.()
  }

  function setPlace(i: number, symbol: string | null) {
    touch()
    setRefused(false)
    setBuilt((row) => row.map((s, j) => (j === i ? symbol : s)))
  }

  function onSlotKey(i: number, event: KeyboardEvent<SVGGElement>) {
    const { key } = event
    let handled = true
    if (key === 'Enter' || key === ' ' || key === 'ArrowUp') setPlace(i, stepSymbol(built[i], alphabet, 1))
    else if (key === 'ArrowDown') setPlace(i, stepSymbol(built[i], alphabet, -1))
    else if (key === 'ArrowRight') slots.current[Math.min(n - 1, i + 1)]?.focus()
    else if (key === 'ArrowLeft') slots.current[Math.max(0, i - 1)]?.focus()
    else if (key === 'Backspace' || key === 'Delete') setPlace(i, null)
    else if (NEW_ROW_SYMBOLS[alphabet].includes(key)) setPlace(i, key)
    else if (SYMBOLS[alphabet].includes(key)) setRefused(true)
    else handled = false
    if (handled) event.preventDefault()
  }

  function flip() {
    touch()
    setRefused(false)
    setBuilt(flipDiagonal(rows, alphabet))
  }

  function newList() {
    touch()
    const next = seed + 1
    setSeed(next)
    setRefused(false)
    setRows(makeRows(n, alphabet, next * 7919))
    setBuilt(Array(n).fill(null))
  }

  const diag = diagonal(rows)
  const differs = differences(built, rows)
  const count = differs.filter(Boolean).length
  const matches = built.flatMap((s, i) => (s != null && s === diag[i] ? [i + 1] : []))
  const prefix = alphabet === 'digits' ? 28 : 0
  const x0 = LABEL + prefix
  const width = x0 + n * CELL + 56
  const newY = HEADER + n * CELL + GAP
  const height = newY + CELL + 6

  let status: string
  if (refused) status = NO_0_OR_9
  else if (count === n) status = 'Your row differs from every row in the list at its diagonal place, so it is not in the list.'
  else if (matches.length > 0) status = `Place ${matches[0]} is the same as row ${matches[0]} there. Change it.`
  else if (count === 0) status = `None of the ${n} diagonal places changed yet.`
  else status = `${count} of ${n} diagonal places changed so far.`

  const label =
    `A list of ${n} rows of ${alphabet === 'digits' ? 'digits' : 'zeros and ones'} with the diagonal marked: ${diag.join(' ')}. ` +
    `Below it, a new row built by changing every diagonal place: ${flipDiagonal(rows, alphabet).join(' ')}. It differs from every row in the list.`

  const drawing = (
    <svg
      className="diagonal-argument__svg"
      viewBox={interactive ? `0 0 ${width} ${height}` : figureBox(width, height)}
      style={interactive ? { maxWidth: width * 1.3 } : undefined}
      data-figure={interactive ? undefined : true}
      role={interactive ? 'group' : 'img'}
      aria-label={interactive ? 'The list and your new row' : label}
    >
      {Array.from({ length: n }, (_, j) => (
        <text key={j} className="diagonal-argument__place" x={x0 + j * CELL + CELL / 2} y={HEADER - 8} aria-hidden="true">
          {j + 1}
        </text>
      ))}
      {rows.map((row, i) => {
        const y = HEADER + i * CELL
        return (
          <g key={i} aria-label={interactive ? `Row ${i + 1}: ${row.join(' ')}` : undefined} role={interactive ? 'img' : undefined}>
            <text className="diagonal-argument__row-label" x={LABEL - 12} y={y + CELL / 2} aria-hidden="true">
              {i + 1}
            </text>
            {prefix > 0 && (
              <text className="diagonal-argument__prefix" x={x0 - 4} y={y + CELL / 2} aria-hidden="true">
                0.
              </text>
            )}
            {row.map((symbol, j) => (
              <g key={j} aria-hidden="true">
                <rect
                  className={j === i ? 'diagonal-argument__cell diagonal-argument__cell--diagonal' : 'diagonal-argument__cell'}
                  x={x0 + j * CELL}
                  y={y}
                  width={CELL}
                  height={CELL}
                />
                <text className={j === i ? 'diagonal-argument__symbol diagonal-argument__symbol--diagonal' : 'diagonal-argument__symbol'} x={x0 + j * CELL + CELL / 2} y={y + CELL / 2}>
                  {symbol}
                </text>
              </g>
            ))}
            <text className="diagonal-argument__more" x={x0 + n * CELL + 12} y={y + CELL / 2} aria-hidden="true">
              …
            </text>
            {differs[i] ? (
              <text className="diagonal-argument__mark" x={x0 + n * CELL + 40} y={y + CELL / 2} aria-hidden="true">
                ≠
              </text>
            ) : built[i] != null ? (
              <text className="diagonal-argument__mark diagonal-argument__mark--same" x={x0 + n * CELL + 40} y={y + CELL / 2} aria-hidden="true">
                =
              </text>
            ) : null}
          </g>
        )
      })}
      <line className="diagonal-argument__rule" x1={x0 - prefix} x2={x0 + n * CELL + 52} y1={newY - GAP / 2} y2={newY - GAP / 2} />
      <text className="diagonal-argument__row-label diagonal-argument__row-label--new" x={LABEL - 12} y={newY + CELL / 2} aria-hidden="true">
        new
      </text>
      {prefix > 0 && (
        <text className="diagonal-argument__prefix" x={x0 - 4} y={newY + CELL / 2} aria-hidden="true">
          0.
        </text>
      )}
      {built.map((symbol, i) => {
        const x = x0 + i * CELL
        const content = (
          <>
            <rect className="diagonal-argument__slot-box" x={x + 2} y={newY + 2} width={CELL - 4} height={CELL - 4} rx={4} />
            <text className={symbol == null ? 'diagonal-argument__symbol diagonal-argument__symbol--empty' : 'diagonal-argument__symbol diagonal-argument__symbol--new'} x={x + CELL / 2} y={newY + CELL / 2}>
              {symbol ?? '?'}
            </text>
          </>
        )
        if (!interactive) return <g key={i}>{content}</g>
        return (
          <g
            key={i}
            ref={(el) => {
              slots.current[i] = el
            }}
            className="diagonal-argument__slot"
            role="button"
            tabIndex={0}
            data-differs={differs[i] ? 'true' : built[i] != null ? 'false' : undefined}
            aria-label={`Place ${i + 1} of your row: ${symbol ?? 'empty'}. Row ${i + 1} has ${diag[i]} here.`}
            onClick={() => setPlace(i, stepSymbol(built[i], alphabet, 1))}
            onKeyDown={(event) => onSlotKey(i, event)}
          >
            {content}
          </g>
        )
      })}
      <text className="diagonal-argument__more" x={x0 + n * CELL + 12} y={newY + CELL / 2} aria-hidden="true">
        …
      </text>
    </svg>
  )

  // Figure mode is the bare drawing, so a fixed frame can size it (see the CSS).
  if (!interactive) return drawing

  return (
    <div className="diagonal-argument" data-mode="interactive">
      {drawing}
      <p className="diagonal-argument__status" aria-live="polite" data-done={count === n ? 'true' : undefined}>
        {status}
      </p>
      <p className="diagonal-argument__help">
        Tap a place in your row to change it, or use the arrow keys.
        {alphabet === 'digits' && ' Digits run from 1 to 8.'}
      </p>
      <div className="diagonal-argument__actions">
        <Button variant="secondary" size="sm" onClick={flip}>
          Flip the diagonal
        </Button>
        <Button variant="ghost" size="sm" onClick={newList}>
          New list
        </Button>
      </div>
    </div>
  )
}
