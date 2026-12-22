import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from '../../ui'
import type { ExplorableProps } from '../types'
import {
  addPoints,
  COEFFICIENT_RANGE,
  curvePaths,
  DEFAULT_VIEW,
  equationText,
  isSingular,
  pickPair,
  pointText,
  qNum,
  rationalPoints,
  samePoint,
  thirdPoint,
  type Point,
  type View,
} from './curve'
import './EllipticCurve.css'
import { validate } from './validate'

const W = 420
const H = 330
const PAD = { left: 10, right: 10, top: 34, bottom: 10 }

type P = NonNullable<Point>

/** Figure mode draws in a 3:2 box (a story beat's frame), the drawing centred in it, so the svg fills the frame exactly. */
function figureBox(width: number, height: number): string {
  const w = Math.max(width, height * 1.5)
  const h = w / 1.5
  return `${(width - w) / 2} ${(height - h) / 2} ${w} ${h}`
}

// Missing or bad params (see validate) fall back to neutral defaults, so the widget never crashes.
function viewFrom(params: Record<string, unknown>): View {
  return params.view !== undefined && validate({ a: 0, b: 0, view: params.view }) === null ? (params.view as View) : DEFAULT_VIEW
}

/** a or b: a whole number in the sliders' range, else the default (y² = x³ − x + 1). */
function coefficient(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isInteger(value) && Math.abs(value) <= COEFFICIENT_RANGE ? value : fallback
}

/** y² = x³ + ax + b: slide a and b, see its rational points, add two of them by chord and tangent. */
export function EllipticCurve({ params, mode, onInteract }: ExplorableProps) {
  const view = viewFrom(params)
  const showAddition = params.showAddition === true
  const interactive = mode === 'interactive'
  const [a, setA] = useState(() => coefficient(params.a, -1))
  const [b, setB] = useState(() => coefficient(params.b, 1))
  const [extra, setExtra] = useState<P[]>([])
  const found = useMemo(() => rationalPoints(a, b, view), [a, b, view])
  const singular = isSingular(a, b)
  const figurePair = useMemo(() => (!interactive && showAddition && !singular ? pickPair(found, a, view) : null), [interactive, showAddition, singular, found, a, view])
  const [picked, setPicked] = useState<P[]>([])
  const clipId = `elliptic-curve-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const interacted = useRef(false)
  const dots = useRef<(SVGGElement | null)[]>([])

  const selection = interactive ? picked : (figurePair ?? [])
  const points = [...found, ...extra.filter((e) => !found.some((f) => samePoint(f, e)))]

  function touch() {
    if (interacted.current) return
    interacted.current = true
    onInteract?.()
  }

  function setCoefficient(which: 'a' | 'b', value: number) {
    touch()
    if (which === 'a') setA(value)
    else setB(value)
    setPicked([])
    setExtra([])
  }

  function pick(p: P) {
    if (!showAddition || singular) return
    touch()
    const next = picked.length >= 2 ? [p] : [...picked, p]
    setPicked(next)
    if (next.length === 2) {
      const sum = addPoints(next[0], next[1], a)
      if (sum && inView(sum) && !points.some((e) => samePoint(e, sum))) setExtra((list) => [...list, sum])
    }
  }

  function showMe() {
    if (!suggestion) return
    touch()
    const pair = suggestion
    setPicked(pair)
    const sum = addPoints(pair[0], pair[1], a)
    if (sum && inView(sum) && !points.some((e) => samePoint(e, sum))) setExtra((list) => [...list, sum])
  }

  const sx = (x: number) => PAD.left + ((x - view.x[0]) / (view.x[1] - view.x[0])) * (W - PAD.left - PAD.right)
  const sy = (y: number) => PAD.top + ((view.y[1] - y) / (view.y[1] - view.y[0])) * (H - PAD.top - PAD.bottom)
  const inView = (p: Point) => !!p && qNum(p.x) >= view.x[0] && qNum(p.x) <= view.x[1] && qNum(p.y) >= view.y[0] && qNum(p.y) <= view.y[1]
  const paths = curvePaths(a, b, view).map((path) => path.map(([x, y], i) => `${i ? 'L' : 'M'}${sx(x).toFixed(2)} ${sy(y).toFixed(2)}`).join(' '))

  // A pair the "add two points for me" button can show; none on some curves, which disables it.
  const suggestion = showAddition && !singular ? pickPair(points, a, view) : null
  const [pP, pQ] = selection
  const sum = selection.length === 2 ? addPoints(pP, pQ, a) : undefined
  const third = selection.length === 2 ? thirdPoint(pP, pQ, a) : undefined
  const equation = equationText(a, b)

  // The line through P and Q (the tangent when they are the same point), across the whole view.
  let line: { x1: number; y1: number; x2: number; y2: number } | null = null
  if (selection.length === 2) {
    const [x1, y1, x2, y2] = [qNum(pP.x), qNum(pP.y), qNum(pQ.x), qNum(pQ.y)]
    if (x1 === x2 && (y1 !== y2 || y1 === 0)) line = { x1: sx(x1), y1: sy(view.y[0]), x2: sx(x1), y2: sy(view.y[1]) }
    else {
      const m = x1 === x2 ? (3 * x1 * x1 + a) / (2 * y1) : (y2 - y1) / (x2 - x1)
      const at = (x: number) => sy(y1 + m * (x - x1))
      line = { x1: sx(view.x[0]), y1: at(view.x[0]), x2: sx(view.x[1]), y2: at(view.x[1]) }
    }
  }

  let status: string
  if (singular) status = `4a³ + 27b² = 0, so ${equation} has a cusp or crosses itself: it is not an elliptic curve.`
  else if (selection.length === 2) {
    const name = samePoint(pP, pQ) ? 'P + P' : 'P + Q'
    status = sum
      ? `${name} = ${pointText(sum)}: the line meets the curve again at ${pointText(third ?? null)}; flip that over the x-axis. Rational in, rational out.`
      : `${name} is the point at infinity, O: the line is vertical and meets the curve nowhere else.`
  } else if (selection.length === 1) status = `P = ${pointText(pP)}. Now pick Q, or P again to double it.`
  else
    status = `${equation}: ${found.length} rational ${found.length === 1 ? 'point' : 'points'} with small denominators in view.${showAddition && found.length > 0 ? ' Pick one as P.' : ''}${showAddition && found.length > 0 && !suggestion ? ' Adding these gives points outside this view.' : ''}`

  function onDotKey(i: number, p: P, event: KeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      pick(p)
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      dots.current[Math.min(points.length - 1, i + 1)]?.focus()
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      dots.current[Math.max(0, i - 1)]?.focus()
    }
  }

  const ticksX: number[] = []
  for (let x = Math.ceil(view.x[0]); x <= Math.floor(view.x[1]); x++) ticksX.push(x)
  const ticksY: number[] = []
  for (let y = Math.ceil(view.y[0]); y <= Math.floor(view.y[1]); y++) ticksY.push(y)
  const labelEvery = Math.max(1, Math.ceil(ticksY.length / 7))

  const figureLabel =
    `The curve ${equation}${singular ? ', which is singular' : ''}, with ${found.length} rational points marked` +
    (sum !== undefined && selection.length === 2
      ? `. The line through P = ${pointText(pP)} and Q = ${pointText(pQ)} meets the curve at a third point; its mirror image in the x-axis is P + Q = ${pointText(sum)}.`
      : `: ${found.map(pointText).join(', ')}.`)

  const drawing = (
    <svg className="elliptic-curve__svg" data-figure={interactive ? undefined : true} viewBox={interactive ? `0 0 ${W} ${H}` : figureBox(W, H)} role={interactive ? 'group' : 'img'} aria-label={interactive ? `Graph of ${equation}` : figureLabel}>
      <defs>
        <clipPath id={clipId}>
          <rect x={PAD.left} y={PAD.top} width={W - PAD.left - PAD.right} height={H - PAD.top - PAD.bottom} />
        </clipPath>
      </defs>
      <rect className="elliptic-curve__frame" x={PAD.left} y={PAD.top} width={W - PAD.left - PAD.right} height={H - PAD.top - PAD.bottom} />
      <g aria-hidden="true">
        {ticksX.map((x) => (
          <line key={`gx${x}`} className="elliptic-curve__grid" x1={sx(x)} x2={sx(x)} y1={PAD.top} y2={H - PAD.bottom} />
        ))}
        {ticksY.map((y) => (
          <line key={`gy${y}`} className="elliptic-curve__grid" x1={PAD.left} x2={W - PAD.right} y1={sy(y)} y2={sy(y)} />
        ))}
        {view.y[0] <= 0 && view.y[1] >= 0 && <line className="elliptic-curve__axis" x1={PAD.left} x2={W - PAD.right} y1={sy(0)} y2={sy(0)} />}
        {view.x[0] <= 0 && view.x[1] >= 0 && <line className="elliptic-curve__axis" x1={sx(0)} x2={sx(0)} y1={PAD.top} y2={H - PAD.bottom} />}
        {ticksX
          .filter((x) => x !== 0)
          .map((x) => (
            <text key={`tx${x}`} className="elliptic-curve__tick" x={sx(x)} y={Math.min(H - PAD.bottom - 8, Math.max(PAD.top + 8, sy(0) + 11))}>
              {x < 0 ? `−${-x}` : x}
            </text>
          ))}
        {ticksY
          .filter((y) => y !== 0 && y % labelEvery === 0)
          .map((y) => (
            <text key={`ty${y}`} className="elliptic-curve__tick elliptic-curve__tick--y" x={Math.max(PAD.left + 12, sx(0) - 5)} y={sy(y)}>
              {y < 0 ? `−${-y}` : y}
            </text>
          ))}
        <text className="elliptic-curve__equation" x={PAD.left} y={16}>
          {equation}
        </text>
        {singular && (
          <text className="elliptic-curve__singular" x={W - PAD.right} y={16}>
            singular
          </text>
        )}
      </g>
      <g clipPath={`url(#${clipId})`} aria-hidden="true">
        {paths.map((d, i) => (
          <path key={i} className="elliptic-curve__curve" d={d} />
        ))}
        {line && <line className="elliptic-curve__chord" {...line} />}
        {sum && third && <line className="elliptic-curve__mirror" x1={sx(qNum(third.x))} x2={sx(qNum(sum.x))} y1={sy(qNum(third.y))} y2={sy(qNum(sum.y))} />}
        {third && inView(third) && <circle className="elliptic-curve__third" cx={sx(qNum(third.x))} cy={sy(qNum(third.y))} r={6} />}
      </g>
      {points.map((p, i) => {
        const cx = sx(qNum(p.x))
        const cy = sy(qNum(p.y))
        const role = selection.findIndex((s) => samePoint(s, p))
        const isSum = !!sum && samePoint(sum, p)
        const isNew = extra.some((e) => samePoint(e, p))
        const dot = (
          <>
            <circle className="elliptic-curve__hit" cx={cx} cy={cy} r={13} />
            <circle className="elliptic-curve__point" data-picked={role >= 0 || undefined} data-new={isNew || undefined} cx={cx} cy={cy} r={role >= 0 ? 6 : 4.5} />
          </>
        )
        if (!interactive || !showAddition || singular) return <g key={pointText(p)} aria-hidden="true">{dot}</g>
        return (
          <g
            key={pointText(p)}
            ref={(el) => {
              dots.current[i] = el
            }}
            className="elliptic-curve__pick"
            role="button"
            tabIndex={0}
            aria-label={`Point ${pointText(p)}${role === 0 ? ', picked as P' : role === 1 ? ', picked as Q' : ''}${isSum ? ', the sum' : ''}`}
            onClick={() => pick(p)}
            onKeyDown={(event) => onDotKey(i, p, event)}
          >
            {dot}
          </g>
        )
      })}
      <g aria-hidden="true">
        {sum && inView(sum) && <circle className="elliptic-curve__sum" cx={sx(qNum(sum.x))} cy={sy(qNum(sum.y))} r={6.5} />}
        {placeLabels(
          [
            ...(selection.length >= 1 ? [{ p: pP, text: selection.length === 2 && samePoint(pP, pQ) ? 'P = Q' : 'P' }] : []),
            ...(selection.length === 2 && !samePoint(pP, pQ) ? [{ p: pQ, text: 'Q' }] : []),
            ...(sum && inView(sum) ? [{ p: sum, text: samePoint(pP, pQ) ? 'P + P' : 'P + Q', accent: true }] : []),
          ].map((l) => ({ ...l, x: sx(qNum(l.p.x)), y: sy(qNum(l.p.y)) })),
          [...points, ...(third && inView(third) ? [third] : [])].map((p) => [sx(qNum(p.x)), sy(qNum(p.y))]),
        )}
      </g>
    </svg>
  )

  // Figure mode is the bare drawing, so a fixed frame can size it (see the CSS).
  if (!interactive) return drawing

  return (
    <div className="elliptic-curve" data-mode="interactive">
      {drawing}
      <p className="elliptic-curve__status" aria-live="polite">
        {status}
      </p>
      {showAddition && selection.length === 2 && (
        <dl className="elliptic-curve__readout">
          <div>
            <dt>P</dt>
            <dd>{pointText(pP)}</dd>
          </div>
          <div>
            <dt>Q</dt>
            <dd>{pointText(pQ)}</dd>
          </div>
          <div data-accent>
            <dt>P + Q</dt>
            <dd>{sum ? pointText(sum) : 'O, the point at infinity'}</dd>
          </div>
        </dl>
      )}
      <div className="elliptic-curve__sliders">
        <Slider name="a" value={a} onChange={(v) => setCoefficient('a', v)} />
        <Slider name="b" value={b} onChange={(v) => setCoefficient('b', v)} />
      </div>
      {showAddition && (
        <div className="elliptic-curve__actions">
          <Button size="sm" variant="secondary" disabled={!suggestion} onClick={showMe}>
            Add two points for me
          </Button>
          <Button size="sm" variant="ghost" disabled={picked.length === 0} onClick={() => setPicked([])}>
            Clear
          </Button>
        </div>
      )}
    </div>
  )
}

/** Put each label in the corner (of four round its point) farthest from the other dots and labels. */
function placeLabels(labels: { x: number; y: number; text: string; accent?: boolean }[], dots: [number, number][]) {
  const taken: [number, number][] = []
  return labels.map((l) => {
    const width = l.text.length * 9
    let best = { dx: 10, dy: -12, anchor: 'start' as 'start' | 'end', score: -Infinity }
    for (const [dx, dy] of [[10, -12], [10, 14], [-10, -12], [-10, 14]]) {
      const anchor = dx > 0 ? 'start' : 'end'
      const cx = l.x + dx + (dx > 0 ? width / 2 : -width / 2)
      const cy = l.y + dy
      const others = [...dots.filter(([x, y]) => Math.hypot(x - l.x, y - l.y) > 1), ...taken]
      let score = Math.min(60, ...others.map(([x, y]) => Math.hypot(x - cx, y - cy)))
      if (cx - width / 2 < PAD.left || cx + width / 2 > W - PAD.right || cy < PAD.top + 8 || cy > H - PAD.bottom - 8) score -= 100
      if (score > best.score) best = { dx, dy, anchor, score }
    }
    taken.push([l.x + best.dx + (best.dx > 0 ? width / 2 : -width / 2), l.y + best.dy])
    return (
      <text
        key={l.text}
        className={l.accent ? 'elliptic-curve__label elliptic-curve__label--accent' : 'elliptic-curve__label'}
        x={l.x + best.dx}
        y={l.y + best.dy}
        textAnchor={best.anchor}
      >
        {l.text}
      </text>
    )
  })
}

function Slider({ name, value, onChange }: { name: string; value: number; onChange: (v: number) => void }) {
  const shown = value < 0 ? `−${-value}` : String(value)
  return (
    <label className="elliptic-curve__slider">
      <span className="elliptic-curve__slider-name">
        {name} = <output>{shown}</output>
      </span>
      <input
        type="range"
        min={-COEFFICIENT_RANGE}
        max={COEFFICIENT_RANGE}
        step={1}
        value={value}
        aria-valuetext={`${name} = ${shown}`}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  )
}
