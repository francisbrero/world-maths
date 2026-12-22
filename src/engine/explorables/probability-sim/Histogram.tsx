import { percent } from './math'

const VIEW_W = 400
const LEFT = 44
const RIGHT = 8
const TOP = 14
const PLOT_H = 150
const VIEW_H = TOP + PLOT_H + 30

export interface HistogramProps {
  /** One label per bar. */
  labels: string[]
  /** Exact chance of each bar. */
  exact: number[]
  /** Observed counts; omitted in figure mode, where the bars are the exact chances. */
  counts?: number[]
  /** The bar to notice, in the accent: the latest outcome, or in a figure the most likely one. */
  last?: number
  /** Short description for screen readers. */
  description: string
  /** An optional title drawn above the bars (figure mode): one line, or several. */
  title?: string | string[]
}

/** The top of the scale and its grid step: at most 4 steps of 5%, 10%, 20% or 25%. */
function niceScale(p: number): { top: number; step: number } {
  for (const step of [0.05, 0.1, 0.2, 0.25]) {
    if (p <= step * 4) return { top: Math.ceil(p / step - 1e-9) * step, step }
  }
  return { top: 1, step: 0.25 }
}

/** Observed shares as bars, the exact chance of each as a terracotta mark. */
export function Histogram({ labels, exact, counts, last, description, title }: HistogramProps) {
  const total = counts?.reduce((a, b) => a + b, 0) ?? 0
  const observed = counts && total > 0 ? counts.map((c) => c / total) : null
  const bars = counts ? (observed ?? labels.map(() => 0)) : exact
  const { top, step } = niceScale(Math.max(...exact, ...bars) * 1.08)
  const gridLines: number[] = []
  for (let v = 0; v <= top + 1e-9; v += step) gridLines.push(Number(v.toFixed(4)))
  const titleLines = title === undefined ? [] : Array.isArray(title) ? title : [title]
  const titleH = titleLines.length * 22
  const slot = (VIEW_W - LEFT - RIGHT) / labels.length
  const barW = Math.min(slot * 0.72, 56)
  const y = (p: number) => titleH + TOP + PLOT_H - (p / top) * PLOT_H
  const labelEvery = slot < 16 ? 2 : 1

  return (
    <svg className="probability-sim__chart" viewBox={counts ? `0 0 ${VIEW_W} ${VIEW_H + titleH}` : frame32(VIEW_W, VIEW_H + titleH)} role="img" aria-label={description}>
      {titleLines.map((line, i) => (
        <text key={line} className="probability-sim__chart-title" x={LEFT} y={16 + i * 22} data-line={i}>
          {line}
        </text>
      ))}
      {gridLines.map((g) => (
        <g key={g}>
          <line className="probability-sim__grid" x1={LEFT} x2={VIEW_W - RIGHT} y1={y(g)} y2={y(g)} data-zero={g === 0 ? 'true' : undefined} />
          <text className="probability-sim__axis" x={LEFT - 6} y={y(g) + 4} textAnchor="end">
            {percent(g)}
          </text>
        </g>
      ))}
      {labels.map((label, i) => {
        const cx = LEFT + slot * (i + 0.5)
        const h = (bars[i] / top) * PLOT_H
        return (
          <g key={label} data-bar={label}>
            <rect
              className="probability-sim__bar"
              data-last={last === i ? 'true' : undefined}
              data-exact={counts ? undefined : 'true'}
              x={cx - barW / 2}
              y={y(0) - h}
              width={barW}
              height={h}
            />
            {counts && <line className="probability-sim__exact" x1={cx - barW / 2 - 3} x2={cx + barW / 2 + 3} y1={y(exact[i])} y2={y(exact[i])} />}
            {i % labelEvery === 0 && (
              <text className="probability-sim__axis probability-sim__axis--x" x={cx} y={y(0) + 18} textAnchor="middle">
                {label}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

/** A 3:2 viewBox with a w × h drawing (from the origin) centred in it, so a figure fills a 3:2 frame exactly. */
function frame32(w: number, h: number): string {
  const width = Math.max(w, h * 1.5)
  const height = width / 1.5
  return [(w - width) / 2, (h - height) / 2, width, height].map((n) => Number(n.toFixed(2))).join(' ')
}
