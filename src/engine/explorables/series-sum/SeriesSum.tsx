import { useRef, useState } from 'react'
import { Button } from '../../ui'
import { Placeholder } from '../Placeholder'
import type { ExplorableProps } from '../types'
import { SERIES, exactPartialSums, formatDecimal, formatGap, gapToLimit, type SeriesKind } from './series'
import { validateSeriesSum } from './validate'
import './SeriesSum.css'

const WIDTH = 320
/** 3:2, the shape of the figure frame, so a figure fills it exactly. */
const HEIGHT = (WIDTH * 2) / 3
const PLOT = { left: 44, right: 280, top: 46, bottom: 174 }
/** The figure shows this many terms (or maxTerms, if fewer). */
const FIGURE_TERMS = 12
/** The x axis always spans at least this many terms, so the first steps aren't stretched. */
const MIN_WINDOW = 10

export function SeriesSum({ params, mode, onInteract }: ExplorableProps) {
  if (validateSeriesSum(params)) return <Placeholder params={params} mode={mode} />
  return (
    <SeriesSumView
      series={params.series as SeriesKind}
      maxTerms={params.maxTerms as number}
      interactive={mode === 'interactive'}
      onInteract={onInteract}
    />
  )
}

function SeriesSumView({
  series: kind,
  maxTerms,
  interactive,
  onInteract,
}: {
  series: SeriesKind
  maxTerms: number
  interactive: boolean
  onInteract?: () => void
}) {
  const series = SERIES[kind]
  const [terms, setTerms] = useState(1)
  const interacted = useRef(false)
  const n = interactive ? terms : Math.min(maxTerms, FIGURE_TERMS)

  const exact = exactPartialSums(series, maxTerms)
  const all = exact.map(({ high, low }) => high + low)
  const sums = all.slice(0, n)
  const sum = sums[n - 1]
  const gap = gapToLimit(series, exact[n - 1])

  // A fixed vertical range, from every partial sum up to maxTerms and the limit, so the plot doesn't jump.
  const low = Math.min(series.limit, ...all)
  const high = Math.max(series.limit, ...all)
  const pad = (high - low) * 0.08 || 0.1
  const yOf = (value: number) => PLOT.bottom - ((value - (low - pad)) / (high - low + 2 * pad)) * (PLOT.bottom - PLOT.top)
  const span = Math.max(n, Math.min(maxTerms, MIN_WINDOW))
  const xOf = (i: number) => PLOT.left + ((i - 1) / (span - 1)) * (PLOT.right - PLOT.left)
  const limitY = yOf(series.limit)
  const lastX = xOf(n)
  const lastY = yOf(sum)
  const showDots = span <= 60

  const set = (next: number) => {
    if (!interacted.current) {
      interacted.current = true
      onInteract?.()
    }
    setTerms(Math.max(1, Math.min(maxTerms, next)))
  }

  const svg = (
    <svg
      className="series-sum__svg"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role={interactive ? 'img' : undefined}
      aria-label={interactive ? `Plot of the sums after 1 to ${n} terms, closing in on ${series.limitLabel}` : undefined}
      aria-hidden={interactive ? undefined : true}
    >
      <text className="series-sum__formula" x={WIDTH / 2} y="22">
        {series.formula}
      </text>
      <line className="series-sum__axis" x1={PLOT.left} y1={PLOT.bottom + 8} x2={PLOT.right} y2={PLOT.bottom + 8} />
      <text className="series-sum__tick" x={PLOT.left} y={PLOT.bottom + 22} textAnchor="middle">
        1
      </text>
      <text className="series-sum__tick" x={PLOT.right} y={PLOT.bottom + 22} textAnchor="middle">
        {span}
      </text>
      <text className="series-sum__tick" x={(PLOT.left + PLOT.right) / 2} y={PLOT.bottom + 22} textAnchor="middle">
        terms added
      </text>
      <text className="series-sum__tick" x={PLOT.left - 8} y={yOf(high) + 3} textAnchor="end">
        {high.toFixed(2)}
      </text>
      <text className="series-sum__tick" x={PLOT.left - 8} y={yOf(low) + 3} textAnchor="end">
        {low.toFixed(2)}
      </text>
      <line className="series-sum__limit" x1={PLOT.left - 4} y1={limitY} x2={PLOT.right + 4} y2={limitY} />
      <text className="series-sum__limit-label" x={PLOT.right + 8} y={limitY}>
        {series.limitLabel}
      </text>
      <line className="series-sum__gap" x1={lastX} y1={lastY} x2={lastX} y2={limitY} />
      <polyline className="series-sum__path" points={sums.map((value, i) => `${xOf(i + 1)},${yOf(value)}`).join(' ')} />
      {showDots &&
        sums.slice(0, -1).map((value, i) => <circle key={i} className="series-sum__dot" cx={xOf(i + 1)} cy={yOf(value)} r="2.4" />)}
      <circle key={n} className="series-sum__latest" cx={lastX} cy={lastY} r="4" />
    </svg>
  )

  if (!interactive) {
    return (
      <div className="series-sum" data-mode="figure">
        {svg}
      </div>
    )
  }

  return (
    <div className="series-sum" data-mode="interactive">
      {svg}
      <dl className="series-sum__readout" aria-live="polite">
        <div>
          <dt>Latest term</dt>
          <dd>{series.termLabel(n - 1)}</dd>
        </div>
        <div>
          <dt>Sum of {n === 1 ? '1 term' : `${n} terms`}</dt>
          <dd>{formatDecimal(sum, series.decimals)}</dd>
        </div>
        <div>
          <dt>Target, {series.limitLabel}</dt>
          <dd>{formatDecimal(series.limit, series.decimals)}</dd>
        </div>
        <div>
          <dt>Off by</dt>
          <dd data-accent="true">{formatGap(gap, series.decimals)}</dd>
        </div>
      </dl>
      <div className="series-sum__controls">
        <label className="series-sum__slider">
          <span>Terms added</span>
          <input
            type="range"
            min={1}
            max={maxTerms}
            step={1}
            value={n}
            onChange={(event) => set(Number(event.target.value))}
          />
        </label>
        <div className="series-sum__buttons">
          <Button size="sm" disabled={n >= maxTerms} onClick={() => set(n + 1)}>
            Add a term
          </Button>
          <Button variant="ghost" size="sm" disabled={n === 1} onClick={() => set(1)}>
            Start again
          </Button>
        </div>
      </div>
    </div>
  )
}
