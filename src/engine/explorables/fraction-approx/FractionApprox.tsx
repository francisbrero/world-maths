import { useId, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Button, IconButton } from '../../ui'
import { figureViewBox } from '../figureViewBox'
import type { ExplorableProps } from '../types'
import {
  closeness,
  closest,
  formatError,
  fractionDigits,
  readParams,
  recordDenominators,
  reduced,
  sharedStart,
  superscript,
  targetSymbol,
  truncated,
} from './maths'
import { fitLabel, labelWidth, overlaps, type LabelBox } from './labels'
import './FractionApprox.css'

const W = 440
const H = 196
const PLOT = { left: 50, right: 430, top: 34, bottom: 160 }
/** Above this many denominators the chart draws one bar per group, the closest in it. */
const BAR_LIMIT = 220
const LINEAR_RANGE_MAX = 300
const LOG_STEPS = 1000
/** Font sizes of the chart's labels (FractionApprox.css), and how close to the right edge one may sit. */
const MARK_SIZE = 13
const CURRENT_SIZE = 15
const EDGE = 2
/** Labels stay right of the y axis's tick labels, which end at PLOT.left - 8. */
const LABEL_LEFT = PLOT.left - 4

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

/** Pick a denominator; see the closest fraction to a target and how far off it is. */
export function FractionApprox({ params, mode, onInteract }: ExplorableProps) {
  const p = readParams(params)
  const [den, setDen] = useState(p.denominator)
  // Where the slider's thumb sits; null after a button moved the value. On a log scale it keeps
  // the thumb where it was dragged, instead of snapping it to the value and bouncing.
  const [sliderPosition, setSliderPosition] = useState<number | null>(null)
  const touched = useRef(false)
  const sliderId = useId()
  const records = useMemo(() => recordDenominators(p.value, p.maxDenominator), [p.value, p.maxDenominator])

  const approx = closest(p.value, den)
  const symbol = targetSymbol(p.target)
  const lowest = reduced(approx)
  const shownValue = fractionDigits(approx.num, den)
  const shownTarget = truncated(p.value)
  const shared = sharedStart(shownValue, shownTarget)
  const exact = approx.error === 0
  const offBy = exact ? '0, exactly' : formatError(approx.error)

  const chart = (
    <Chart
      value={p.value}
      maxDen={p.maxDenominator}
      den={den}
      records={records}
      highlight={p.highlight}
      label={`Closest fractions to ${symbol} for each denominator up to ${p.maxDenominator}: the higher the bar, the closer. ${approx.num}/${den} is off by ${offBy}.`}
      onPick={mode === 'interactive' ? (d) => choose(d) : undefined}
    />
  )

  if (mode === 'figure') {
    return (
      <div className="fraction-approx" data-mode="figure">
        {chart}
      </div>
    )
  }

  function choose(d: number) {
    const next = clamp(Math.round(d), 1, p.maxDenominator)
    if (next === den) return
    setDen(next)
    if (!touched.current) {
      touched.current = true
      onInteract?.()
    }
  }

  const logScale = p.maxDenominator - 1 > LINEAR_RANGE_MAX
  const ratio = Math.log(p.maxDenominator)
  const toSlider = (d: number) => (logScale ? Math.round((LOG_STEPS * Math.log(d)) / ratio) : d)
  const fromSlider = (v: number) => (logScale ? Math.round(Math.exp((v / LOG_STEPS) * ratio)) : v)
  const sliderValue = sliderPosition !== null && fromSlider(sliderPosition) === den ? sliderPosition : toSlider(den)
  // The next denominator whose fraction is closer than this one (not just the next record).
  let nextCloser: number | undefined
  for (let d = den + 1; d <= p.maxDenominator && nextCloser === undefined; d++)
    if (closest(p.value, d).error < approx.error * (1 - 1e-9)) nextCloser = d

  return (
    <div className="fraction-approx" data-mode="interactive">
      {chart}
      <div className="fraction-approx__readout">
        <p className="fraction-approx__fraction" aria-hidden="true">
          <span>{approx.num}</span>
          <span>{den}</span>
        </p>
        <dl className="fraction-approx__values">
          <div>
            <dt>
              {approx.num}/{den}
            </dt>
            <dd>
              <Digits text={shownValue} shared={shared} />
            </dd>
          </div>
          <div>
            <dt>{symbol}</dt>
            <dd>
              <Digits text={shownTarget} shared={shared} />
            </dd>
          </div>
          <div>
            <dt>Off by</dt>
            <dd>{offBy}</dd>
          </div>
        </dl>
        {lowest && (
          <p className="fraction-approx__note">
            The same number as {lowest.num}/{lowest.den}.
          </p>
        )}
        <p className="fraction-approx__sr" aria-live="polite" aria-atomic="true">
          {approx.num}/{den} is {fractionDigits(approx.num, den, 6)}…, off by {offBy}.
        </p>
      </div>
      <div className="fraction-approx__controls">
        <label className="fraction-approx__label" htmlFor={sliderId}>
          Denominator
        </label>
        <div className="fraction-approx__slider-row">
          <IconButton label="Denominator down one" variant="secondary" size="sm" disabled={den <= 1} onClick={() => choose(den - 1)}>
            −
          </IconButton>
          <input
            id={sliderId}
            className="fraction-approx__slider"
            type="range"
            min={toSlider(1)}
            max={toSlider(p.maxDenominator)}
            step={1}
            value={sliderValue}
            aria-valuetext={`${den}: ${approx.num}/${den}`}
            onChange={(e) => {
              const position = Number(e.target.value)
              const step = position - sliderValue
              let next = fromSlider(position)
              // On the log scale one arrow step can round back to the same value: move by one instead,
              // and snap the thumb to it so the next step goes on from there.
              if (next === den && Math.abs(step) === 1) next = den + step
              setSliderPosition(next === fromSlider(position) ? position : toSlider(next))
              choose(next)
            }}
          />
          <IconButton
            label="Denominator up one"
            variant="secondary"
            size="sm"
            disabled={den >= p.maxDenominator}
            onClick={() => choose(den + 1)}
          >
            +
          </IconButton>
        </div>
        <div className="fraction-approx__jumps">
          <Button variant="secondary" size="sm" disabled={!nextCloser} onClick={() => nextCloser && choose(nextCloser)}>
            {nextCloser ? 'Find a closer one' : `None closer from ${den} to ${p.maxDenominator}`}
          </Button>
          {p.highlight.map(([n, d]) => (
            <Button
              key={`${n}/${d}`}
              variant={d === den ? 'primary' : 'secondary'}
              size="sm"
              aria-pressed={d === den}
              onClick={() => choose(d)}
            >
              {n}/{d}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}

/** A decimal with the digits it shares with the target marked. */
function Digits({ text, shared }: { text: string; shared: string }) {
  return (
    <span className="fraction-approx__digits">
      {shared && <mark>{shared}</mark>}
      {text.slice(shared.length)}…
    </span>
  )
}

interface ChartProps {
  value: number
  maxDen: number
  den: number
  records: number[]
  highlight: [number, number][]
  label: string
  onPick?: (den: number) => void
}

/** One bar per denominator: the higher, the closer its fraction (a log scale of the error). */
function Chart({ value, maxDen, den, records, highlight, label, onPick }: ChartProps) {
  const heights = useMemo(() => {
    const all: number[] = [0]
    for (let d = 1; d <= maxDen; d++) all.push(closeness(closest(value, d).error))
    return all
  }, [value, maxDen])
  const finite = heights.filter(Number.isFinite)
  const top = Math.min(10, Math.max(4, Math.ceil(Math.max(...finite))))
  const y = (c: number) => PLOT.bottom - (clamp(c, 0, top) / top) * (PLOT.bottom - PLOT.top)
  const groups = Math.min(maxDen, BAR_LIMIT)
  const slot = (PLOT.right - PLOT.left) / groups
  const groupOf = (d: number) => Math.min(groups - 1, Math.floor(((d - 1) * groups) / maxDen))
  const xOf = (d: number) => PLOT.left + (groupOf(d) + 0.5) * slot
  const recordSet = new Set(records)

  const bars = []
  for (let g = 0; g < groups; g++) {
    const first = Math.floor((g * maxDen) / groups) + 1
    const last = Math.floor(((g + 1) * maxDen) / groups)
    let h = 0
    let record = false
    for (let d = first; d <= last; d++) {
      h = Math.max(h, heights[d])
      record ||= recordSet.has(d)
    }
    const current = den >= first && den <= last
    bars.push(
      <rect
        key={g}
        className="fraction-approx__bar"
        data-kind={current ? 'current' : record ? 'record' : 'plain'}
        x={PLOT.left + g * slot + slot * 0.15}
        width={Math.max(0.8, slot * 0.7)}
        y={y(current ? heights[den] : h)}
        height={PLOT.bottom - y(current ? heights[den] : h)}
      />,
    )
  }

  const ticks = []
  for (let n = 2; n <= top; n += 2) ticks.push(n)
  const current = closest(value, den)
  // Labels sit over their bars, moved in from the edges so none is cut off; a highlight whose label
  // would run into one already placed (the current fraction's first) is left unlabelled.
  const place = (num: number, d: number, size: number): LabelBox => {
    const width = labelWidth(`${num}/${d}`, size)
    return { x: fitLabel(xOf(d), width, LABEL_LEFT, W - EDGE), y: y(heights[d]) - 6, width }
  }
  const currentLabel = place(current.num, den, CURRENT_SIZE)
  const placed = [currentLabel]
  const labelled: (LabelBox & { num: number; den: number })[] = []
  for (const [n, d] of highlight) {
    if (d === den) continue
    const box = place(n, d, MARK_SIZE)
    if (placed.some((other) => overlaps(box, other, CURRENT_SIZE))) continue
    placed.push(box)
    labelled.push({ ...box, num: n, den: d })
  }

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * W
    const g = clamp(Math.floor((x - PLOT.left) / slot), 0, groups - 1)
    const first = Math.floor((g * maxDen) / groups) + 1
    const last = Math.floor(((g + 1) * maxDen) / groups)
    // In a group, the closest fraction is the one worth landing on.
    let best = first
    for (let d = first; d <= last; d++) if (heights[d] > heights[best]) best = d
    onPick?.(best)
  }

  return (
    <svg
      className="fraction-approx__chart"
      viewBox={onPick ? `0 0 ${W} ${H}` : figureViewBox(0, 0, W, H)}
      role="img"
      aria-label={label}
      onPointerDown={
        onPick
          ? (e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId)
              pick(e)
            }
          : undefined
      }
      onPointerMove={onPick ? (e) => e.buttons && pick(e) : undefined}
      data-pickable={onPick ? '' : undefined}
    >
      <text className="fraction-approx__axis-title" x={PLOT.left - 8} y={14} textAnchor="end">
        off by
      </text>
      {ticks.map((n) => (
        <g key={n}>
          <line className="fraction-approx__grid" x1={PLOT.left} x2={PLOT.right} y1={y(n)} y2={y(n)} />
          <text className="fraction-approx__tick" x={PLOT.left - 8} y={y(n) + 4} textAnchor="end">
            {n <= 3 ? (10 ** -n).toFixed(n) : `10${superscript(-n)}`}
          </text>
        </g>
      ))}
      {bars}
      <line className="fraction-approx__axis" x1={PLOT.left} x2={PLOT.right} y1={PLOT.bottom} y2={PLOT.bottom} />
      <text className="fraction-approx__tick" x={xOf(1)} y={PLOT.bottom + 16} textAnchor="middle">
        1
      </text>
      <text className="fraction-approx__tick" x={PLOT.right} y={PLOT.bottom + 16} textAnchor="end">
        {maxDen}
      </text>
      <text className="fraction-approx__axis-title" x={(PLOT.left + PLOT.right) / 2} y={PLOT.bottom + 30} textAnchor="middle">
        denominator
      </text>
      {labelled.map((label) => (
        <text key={label.den} className="fraction-approx__mark" x={label.x} y={label.y} textAnchor="middle">
          {label.num}/{label.den}
        </text>
      ))}
      <text className="fraction-approx__mark" data-kind="current" x={currentLabel.x} y={currentLabel.y} textAnchor="middle">
        {current.num}/{den}
      </text>
    </svg>
  )
}
