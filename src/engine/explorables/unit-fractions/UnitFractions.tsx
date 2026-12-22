import { useId, useRef, useState } from 'react'
import { Button, IconButton } from '../../ui'
import { figureViewBox } from '../figureViewBox'
import type { ExplorableProps } from '../types'
import {
  circleRule,
  compare,
  decimal,
  DIAMETER_MAX,
  frac,
  greedyPiece,
  MAX_PIECES,
  MAX_TYPED,
  readParams,
  show,
  showUnits,
  sub,
  sumOfUnits,
  tableSplit,
  TAKE_AWAY_MAX,
  TAKE_AWAY_MIN,
  toNumber,
  type Frac,
} from './maths'
import './UnitFractions.css'

/** Split a fraction into distinct unit fractions, or try the circle rule "take away 1/k of the diameter and square the rest". */
export function UnitFractions(props: ExplorableProps) {
  const p = readParams(props.params)
  return p.mode === 'rhind-circle' ? <CircleRule {...props} /> : <Split {...props} />
}

// Split mode

const W = 450
const X0 = 25
const BAR_W = 400
const LOAF = { y: 30, h: 44 }
const SHARE = { y: 140, h: 50 }
const LABEL_SIZE = 15
const textWidth = (s: string, size: number) => s.length * size * 0.6

interface BarsProps {
  num: number
  den: number
  pieces: bigint[]
  left: Frac
  /** The newest piece, marked. */
  latest?: bigint
}

/** The whole cut into den slices with num shaded, and below it that share, magnified, filled by the pieces. */
function Bars({ num, den, pieces, left, latest }: BarsProps) {
  const id = useId()
  const shareW = (BAR_W * num) / den
  const target = frac(num, den)
  const widths = pieces.map((k) => (BAR_W * toNumber(frac(1n, k))) / toNumber(target))
  const starts = widths.map((_, i) => X0 + widths.slice(0, i).reduce((s, w) => s + w, 0))
  const drawn = pieces.map((k, i) => {
    const label = `1/${k}`
    return { k, x: starts[i], w: widths[i], label, labelled: widths[i] >= textWidth(label, LABEL_SIZE) + 8, tone: i % 2 ? 'b' : 'a' }
  })
  const x = X0 + widths.reduce((s, w) => s + w, 0)
  const gap = X0 + BAR_W - x
  const leftLabel = `left ${show(left)}`
  const slices = den <= 60 ? Array.from({ length: den - 1 }, (_, i) => X0 + (BAR_W * (i + 1)) / den) : []
  // Clear of "1 whole" at the right end.
  const shareLabelX = Math.min(Math.max(X0 + shareW / 2, X0 + 22), X0 + BAR_W - 90)
  return (
    <g>
      <defs>
        <clipPath id={`${id}-loaf`}>
          <rect x={X0} y={LOAF.y} width={BAR_W} height={LOAF.h} rx={16} />
        </clipPath>
        <pattern id={`${id}-hatch`} width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line className="unit-fractions__hatch" x1={0} y1={0} x2={0} y2={8} />
        </pattern>
      </defs>
      <text className="unit-fractions__small" x={X0 + BAR_W} y={LOAF.y - 10} textAnchor="end">
        1 whole
      </text>
      <text className="unit-fractions__share-label" x={shareLabelX} y={LOAF.y - 10} textAnchor="middle">
        {num}/{den}
      </text>
      <g clipPath={`url(#${id}-loaf)`}>
        <rect className="unit-fractions__loaf" x={X0} y={LOAF.y} width={BAR_W} height={LOAF.h} />
        <rect className="unit-fractions__share" x={X0} y={LOAF.y} width={shareW} height={LOAF.h} />
        {slices.map((sx) => (
          <line key={sx} className="unit-fractions__slice" x1={sx} x2={sx} y1={LOAF.y} y2={LOAF.y + LOAF.h} />
        ))}
      </g>
      <rect className="unit-fractions__loaf-edge" x={X0} y={LOAF.y} width={BAR_W} height={LOAF.h} rx={16} />
      <line className="unit-fractions__share-edge" x1={X0 + shareW} x2={X0 + shareW} y1={LOAF.y - 4} y2={LOAF.y + LOAF.h + 4} />
      <line className="unit-fractions__zoom" x1={X0} y1={LOAF.y + LOAF.h} x2={X0} y2={SHARE.y} />
      <line className="unit-fractions__zoom" x1={X0 + shareW} y1={LOAF.y + LOAF.h} x2={X0 + BAR_W} y2={SHARE.y} />
      {gap > 0.01 && <rect x={x} y={SHARE.y} width={gap} height={SHARE.h} fill={`url(#${id}-hatch)`} />}
      {drawn.map((piece) => (
        <g key={String(piece.k)} data-latest={piece.k === latest ? '' : undefined}>
          <rect className="unit-fractions__piece" data-tone={piece.tone} x={piece.x} y={SHARE.y} width={piece.w} height={SHARE.h} />
          {piece.labelled && (
            <text
              className="unit-fractions__piece-label"
              data-tone={piece.tone}
              x={piece.x + piece.w / 2}
              y={SHARE.y + SHARE.h / 2 + LABEL_SIZE * 0.35}
              textAnchor="middle"
            >
              {piece.label}
            </text>
          )}
        </g>
      ))}
      <rect className="unit-fractions__share-frame" x={X0} y={SHARE.y} width={BAR_W} height={SHARE.h} />
      {!isZeroFrac(left) &&
        (gap >= textWidth(leftLabel, 13) + 8 ? (
          <text className="unit-fractions__left" x={x + gap / 2} y={SHARE.y + SHARE.h / 2 + 4.5} textAnchor="middle">
            {leftLabel}
          </text>
        ) : (
          // Too narrow to hold its label: the label goes under the bar's right end.
          <text className="unit-fractions__left" x={X0 + BAR_W} y={SHARE.y + SHARE.h + 17} textAnchor="end">
            {leftLabel}
          </text>
        ))}
    </g>
  )
}

const isZeroFrac = (f: Frac) => f.n === 0n

/** "2/7 = 1/4 + 1/28", "2/7 = 1/4 + …" or "2/7 = ?" */
function equation(num: number, den: number, pieces: bigint[], left: Frac): string {
  if (!pieces.length) return `${num}/${den} = ?`
  return `${num}/${den} = ${showUnits(pieces)}${isZeroFrac(left) ? '' : ' + …'}`
}

function SplitFigure({ num, den, pieces }: { num: number; den: number; pieces: bigint[] }) {
  const left = sub(frac(num, den), sumOfUnits(pieces))
  const eq = equation(num, den, pieces, left)
  const size = 20
  const fits = textWidth(eq, size) <= BAR_W
  return (
    <div className="unit-fractions" data-mode="figure">
      <svg className="unit-fractions__svg" viewBox={figureViewBox(0, 0, W, 268)} aria-hidden="true">
        <Bars num={num} den={den} pieces={pieces} left={left} />
        <text
          className="unit-fractions__equation"
          x={W / 2}
          y={244}
          textAnchor="middle"
          textLength={fits ? undefined : BAR_W}
          lengthAdjust="spacingAndGlyphs"
        >
          {eq}
        </text>
      </svg>
    </div>
  )
}

function Split({ params, mode, onInteract }: ExplorableProps) {
  const p = readParams(params)
  const [which, setWhich] = useState(0)
  const [pieces, setPieces] = useState<bigint[]>([])
  const [text, setText] = useState(String(p.fractions[0][1]))
  const touched = useRef(false)
  const inputId = useId()
  const hintId = useId()

  if (mode === 'figure') return <SplitFigure num={p.fractions[0][0]} den={p.fractions[0][1]} pieces={p.pieces} />

  const [num, den] = p.fractions[Math.min(which, p.fractions.length - 1)]
  const target = frac(num, den)
  const left = sub(target, sumOfUnits(pieces))
  const done = isZeroFrac(left)
  const table = tableSplit(num, den)
  const full = pieces.length >= MAX_PIECES

  const touch = () => {
    if (touched.current) return
    touched.current = true
    onInteract?.()
  }
  const update = (next: bigint[]) => {
    setPieces(next)
    touch()
  }
  /** Adds 1/k and offers 1/(k + 1) next: the next smaller piece. */
  const addPiece = (k: bigint) => {
    update([...pieces, k])
    if (k < BigInt(MAX_TYPED)) setText(String(k + 1n))
  }
  const pick = (i: number) => {
    if (i === which) return
    setWhich(i)
    setPieces([])
    setText(String(p.fractions[i][1]))
    touch()
  }

  const typed = /^\d{1,6}$/.test(text) ? Number(text) : NaN
  const k = Number.isInteger(typed) && typed >= 2 && typed <= MAX_TYPED ? BigInt(typed) : null
  let problem: string | null = null
  if (done) problem = 'Nothing is left to split.'
  else if (full) problem = `That makes ${MAX_PIECES} pieces: undo one to try another.`
  else if (k === null) problem = `Type a whole number from 2 to ${MAX_TYPED}.`
  else if (pieces.includes(k)) problem = `1/${k} is already in: every piece must be different.`
  else if (compare(frac(1n, k), left) > 0) problem = `1/${k} is more than what is left, ${show(left)}.`
  const nudge = (step: number) => {
    const base = k ?? BigInt(den)
    const next = base + BigInt(step)
    if (next >= 2n && next <= BigInt(MAX_TYPED)) setText(String(next))
  }
  const greedy = done || full ? null : greedyPiece(left, pieces)
  const sameAsTable = table !== null && pieces.length === table.length && table.every((t) => pieces.includes(t))

  let status: string
  if (!pieces.length) status = `Split ${num}/${den} into unit fractions, each with 1 on top, all different.`
  else if (!done) status = `Left: ${show(left)}.`
  else if (sameAsTable) status = `Done, in ${pieces.length} pieces: the same split as the 2/n table.`
  else if (table) status = `Done, in ${pieces.length} pieces. The 2/n table splits it as ${showUnits(table)}.`
  else status = `Done, in ${pieces.length} pieces.`

  return (
    <div className="unit-fractions" data-mode="interactive">
      {p.fractions.length > 1 && (
        <div className="unit-fractions__choices" role="group" aria-label="Fraction to split">
          {p.fractions.map(([n, d], i) => (
            <Button key={`${n}/${d}`} variant={i === which ? 'primary' : 'secondary'} size="sm" aria-pressed={i === which} onClick={() => pick(i)}>
              {n}/{d}
            </Button>
          ))}
        </div>
      )}
      <svg
        className="unit-fractions__svg"
        viewBox={`0 0 ${W} ${SHARE.y + SHARE.h + 24}`}
        role="img"
        aria-label={`${num}/${den} of a whole, magnified below and filled by ${pieces.length ? showUnits(pieces) : 'no pieces yet'}${done ? '' : `, with ${show(left)} left`}.`}
      >
        <Bars num={num} den={den} pieces={pieces} left={left} latest={pieces.at(-1)} />
      </svg>
      <div className="unit-fractions__readout">
        <p className="unit-fractions__eq">{equation(num, den, pieces, left)}</p>
        <p className="unit-fractions__status" data-done={done ? '' : undefined} aria-live="polite">
          {status}
        </p>
      </div>
      <div className="unit-fractions__controls">
        <label className="unit-fractions__label" htmlFor={inputId}>
          Add a unit fraction
        </label>
        <div className="unit-fractions__input-row">
          <span className="unit-fractions__one" aria-hidden="true">
            1/
          </span>
          <IconButton label="Denominator down one" variant="secondary" size="sm" disabled={k !== null && k <= 2n} onClick={() => nudge(-1)}>
            −
          </IconButton>
          <input
            id={inputId}
            className="unit-fractions__input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={text}
            aria-describedby={hintId}
            aria-invalid={k === null || undefined}
            onChange={(e) => setText(e.target.value.replace(/\D/g, '').slice(0, 6))}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault()
                nudge(e.key === 'ArrowUp' ? 1 : -1)
              } else if (e.key === 'Enter' && k !== null && !problem) addPiece(k)
            }}
          />
          <IconButton label="Denominator up one" variant="secondary" size="sm" disabled={k !== null && k >= BigInt(MAX_TYPED)} onClick={() => nudge(1)}>
            +
          </IconButton>
          <Button size="sm" disabled={k === null || problem !== null} onClick={() => k !== null && addPiece(k)}>
            Add{k === null ? '' : ` 1/${k}`}
          </Button>
        </div>
        <p id={hintId} className="unit-fractions__hint" data-error={k === null && !done ? '' : undefined}>
          {problem ?? 'Pieces must all be different and fit in what is left.'}
        </p>
        <div className="unit-fractions__actions">
          <Button variant="secondary" size="sm" disabled={greedy === null} onClick={() => greedy !== null && update([...pieces, greedy])}>
            Biggest piece that fits
          </Button>
          {table && (
            <Button variant="secondary" size="sm" disabled={sameAsTable} onClick={() => update(table)}>
              The 2/n table
            </Button>
          )}
          <Button variant="ghost" size="sm" disabled={!pieces.length} onClick={() => update(pieces.slice(0, -1))}>
            Undo
          </Button>
          <Button variant="ghost" size="sm" disabled={!pieces.length} onClick={() => update([])}>
            Start again
          </Button>
        </div>
      </div>
    </div>
  )
}

// Circle mode

const C = { x: 145, y: 150, r: 110 }

function CircleDrawing({ diameter, k, label }: { diameter: number; k: number; label?: string }) {
  const rule = circleRule(diameter, k)
  const side = ((k - 1) / k) * 2 * C.r
  const left = C.x - C.r
  const right = C.x + C.r
  const cutX = right - (2 * C.r) / k
  const ticks = k <= 20 ? Array.from({ length: k - 1 }, (_, i) => left + ((i + 1) * 2 * C.r) / k) : []
  const topY = C.y - C.r - 16
  const bottomY = C.y + C.r + 16
  const sq = { x: C.x - side / 2, y: C.y - side / 2 }
  const percent = rule.relativeError * 100
  // Exact: 8² = 64, 8.75² = 76.5625; or, when the side has no short decimal, (80/9)² ≈ 79.01.
  const sideFrac = frac((k - 1) * diameter, k)
  const shortSide = Number(decimal(rule.side)) === rule.side
  const squareText = shortSide
    ? `${decimal(rule.side)}² = ${decimal(rule.square, 4)}`
    : `(${show(sideFrac)})² ≈ ${decimal(rule.square)}`
  const rows: [string, string][] = [
    ['square', squareText],
    ['circle', `π × ${decimal(diameter / 2)}² ≈ ${decimal(rule.circle)}`],
    ['off by', `${percent >= 0 ? '+' : '−'}${decimal(Math.abs(percent))}%`],
    ['π, in effect', `${show(rule.impliedPi)} ≈ ${toNumber(rule.impliedPi).toFixed(4)}`],
  ]
  return (
    <svg
      className="unit-fractions__svg"
      viewBox={figureViewBox(0, 0, W, 300)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle className="unit-fractions__circle" cx={C.x} cy={C.y} r={C.r} />
      <rect className="unit-fractions__square" x={sq.x} y={sq.y} width={side} height={side} />
      {/* The diameter, above, with its 1/k cut in the accent. */}
      <line className="unit-fractions__dim" x1={left} x2={right} y1={topY} y2={topY} />
      {ticks.map((t) => (
        <line key={t} className="unit-fractions__tick" x1={t} x2={t} y1={topY - 3} y2={topY + 3} />
      ))}
      <line className="unit-fractions__cut" x1={cutX} x2={right} y1={topY} y2={topY} />
      <line className="unit-fractions__dim" x1={left} x2={left} y1={topY - 7} y2={topY + 7} />
      <line className="unit-fractions__dim" x1={right} x2={right} y1={topY - 7} y2={topY + 7} />
      <text className="unit-fractions__dim-label" x={(left + cutX) / 2} y={topY - 8} textAnchor="middle">
        {diameter}
      </text>
      <text className="unit-fractions__cut-label" x={(cutX + right) / 2} y={topY - 8} textAnchor="middle">
        −1/{k}
      </text>
      <line className="unit-fractions__guide" x1={left} x2={left} y1={topY + 7} y2={C.y} />
      <line className="unit-fractions__guide" x1={right} x2={right} y1={topY + 7} y2={C.y} />
      {/* The square's side, below. */}
      <line className="unit-fractions__dim" x1={sq.x} x2={sq.x + side} y1={bottomY} y2={bottomY} />
      <line className="unit-fractions__dim" x1={sq.x} x2={sq.x} y1={bottomY - 7} y2={bottomY + 7} />
      <line className="unit-fractions__dim" x1={sq.x + side} x2={sq.x + side} y1={bottomY - 7} y2={bottomY + 7} />
      <text className="unit-fractions__dim-label" x={C.x} y={bottomY + 22} textAnchor="middle">
        {shortSide ? decimal(rule.side) : `≈ ${decimal(rule.side)}`}
      </text>
      {rows.map(([name, value], i) => (
        <g key={name}>
          <text className="unit-fractions__small" x={282} y={58 + i * 62}>
            {name}
          </text>
          <text className="unit-fractions__value" data-row={name === 'π, in effect' ? 'pi' : undefined} x={282} y={82 + i * 62}>
            {value}
          </text>
        </g>
      ))}
    </svg>
  )
}

function CircleRule({ params, mode, onInteract }: ExplorableProps) {
  const p = readParams(params)
  const [diameter, setDiameter] = useState(p.diameter)
  const [k, setK] = useState(p.takeAway)
  const touched = useRef(false)

  if (mode === 'figure')
    return (
      <div className="unit-fractions" data-mode="figure">
        <CircleDrawing diameter={p.diameter} k={p.takeAway} />
      </div>
    )

  const touch = () => {
    if (touched.current) return
    touched.current = true
    onInteract?.()
  }
  const rule = circleRule(diameter, k)
  const errorOf = (j: number) => Math.abs(circleRule(1, j).relativeError)
  let best = TAKE_AWAY_MIN
  for (let j = TAKE_AWAY_MIN; j <= TAKE_AWAY_MAX; j++) if (errorOf(j) < errorOf(best)) best = j
  const percent = decimal(Math.abs(rule.relativeError * 100))
  const status = `Taking away 1/${k} gives π ≈ ${show(rule.impliedPi)} ≈ ${toNumber(rule.impliedPi).toFixed(4)}, ${percent}% too ${rule.relativeError >= 0 ? 'big' : 'small'}${k === best ? `. No other 1/k from 1/${TAKE_AWAY_MIN} to 1/${TAKE_AWAY_MAX} comes closer.` : '.'}`

  return (
    <div className="unit-fractions" data-mode="interactive">
      <CircleDrawing
        diameter={diameter}
        k={k}
        label={`A circle ${diameter} across, and a square of side ${decimal(rule.side)}: the diameter less 1/${k} of it. The square's area is about ${decimal(rule.square)}, the circle's about ${decimal(rule.circle)}.`}
      />
      <p className="unit-fractions__status" aria-live="polite">
        {status}
      </p>
      <div className="unit-fractions__steppers">
        <Stepper
          label="Diameter"
          value={String(diameter)}
          down={diameter > 1 ? () => (setDiameter(diameter - 1), touch()) : undefined}
          up={diameter < DIAMETER_MAX ? () => (setDiameter(diameter + 1), touch()) : undefined}
        />
        <Stepper
          label="Take away"
          value={`1/${k}`}
          // Less taken away is a smaller fraction, 1/(k + 1).
          down={k < TAKE_AWAY_MAX ? () => (setK(k + 1), touch()) : undefined}
          up={k > TAKE_AWAY_MIN ? () => (setK(k - 1), touch()) : undefined}
        />
      </div>
    </div>
  )
}

function Stepper({ label, value, down, up }: { label: string; value: string; down?: () => void; up?: () => void }) {
  return (
    <div className="unit-fractions__stepper" role="group" aria-label={label}>
      <span className="unit-fractions__label">{label}</span>
      <div className="unit-fractions__stepper-row">
        <IconButton label={`${label}: less`} variant="secondary" size="sm" disabled={!down} onClick={down}>
          −
        </IconButton>
        <output className="unit-fractions__stepper-value">{value}</output>
        <IconButton label={`${label}: more`} variant="secondary" size="sm" disabled={!up} onClick={up}>
          +
        </IconButton>
      </div>
    </div>
  )
}
