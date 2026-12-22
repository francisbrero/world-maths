import { useId, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { ExplorableProps } from '../types'
import {
  COEFFICIENTS,
  LIMIT,
  dipsBelow,
  equalsText,
  evaluate,
  formatEquation,
  formatNumber,
  integral,
  polynomial,
  type Family,
} from './math'
import { readCoordinatePlotParams } from './validate'
import './CoordinatePlot.css'

const VIEW = 400
const MID = VIEW / 2
const UNIT = 36 // SVG units per unit of x or y: the plot spans −5 to 5 in 360 units
const sx = (x: number) => MID + x * UNIT
const sy = (y: number) => MID - y * UNIT
const TICKS = [-4, -2, 2, 4]

function curvePath(poly: number[], from: number, to: number, steps: number): string {
  const points: string[] = []
  for (let i = 0; i <= steps; i++) {
    const x = from + ((to - from) * i) / steps
    const y = Math.max(-20, Math.min(20, evaluate(poly, x)))
    points.push(`${sx(x).toFixed(2)} ${sy(y).toFixed(2)}`)
  }
  return `M${points.join('L')}`
}

function areaText(family: Family, k: number[], from: number, to: number): { text: string; note?: string } {
  if (family === 'circle') {
    const r = k[2]
    return { text: `Area inside: π × ${formatNumber(r)}² ${equalsText(Math.PI * r * r)}` }
  }
  const poly = polynomial(family, k)
  return {
    text: `Area from x = ${formatNumber(from)} to x = ${formatNumber(to)} ${equalsText(integral(poly, from, to))}`,
    note: dipsBelow(poly, from, to) ? 'Parts below the x-axis count as negative.' : undefined,
  }
}

/** Drag a curve's coefficients and watch it move on the grid; optionally shade the area under it. */
function CoordinatePlotWidget({ params, mode, onInteract }: ExplorableProps) {
  const start = readCoordinatePlotParams(params)
  const { family, showArea } = start
  const [k, setK] = useState(start.coefficients)
  const [to, setTo] = useState(start.area[1])
  const from = start.area[0]
  const interacted = useRef(false)
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const interactive = mode === 'interactive'
  const sliders = COEFFICIENTS[family]

  function touch() {
    if (interacted.current) return
    interacted.current = true
    onInteract?.()
  }

  const equation = formatEquation(family, k)
  const area = showArea ? areaText(family, k, from, to) : null
  const poly = family === 'circle' ? null : polynomial(family, k)

  const grid = []
  for (let i = -LIMIT; i <= LIMIT; i++) {
    if (i === 0) continue
    grid.push(<line key={`v${i}`} className="coordinate-plot__grid" x1={sx(i)} x2={sx(i)} y1={sy(LIMIT)} y2={sy(-LIMIT)} />)
    grid.push(<line key={`h${i}`} className="coordinate-plot__grid" x1={sx(-LIMIT)} x2={sx(LIMIT)} y1={sy(i)} y2={sy(i)} />)
  }

  let shape
  if (family === 'circle') {
    const [h, kk, r] = k
    shape = (
      <>
        <circle
          className="coordinate-plot__curve"
          data-area={showArea ? 'true' : undefined}
          cx={sx(h)}
          cy={sy(kk)}
          r={r * UNIT}
        />
        <circle className="coordinate-plot__centre" cx={sx(h)} cy={sy(kk)} r={3.5} />
      </>
    )
  } else {
    const p = poly as number[]
    const region = `M${sx(from)} ${sy(0)}${curvePath(p, from, to, 120).replace('M', 'L')}L${sx(to)} ${sy(0)}Z`
    shape = (
      <>
        {showArea && (
          <g className="coordinate-plot__area">
            <path className="coordinate-plot__area-above" d={region} clipPath={`url(#${id}-above)`} />
            <path className="coordinate-plot__area-below" d={region} clipPath={`url(#${id}-below)`} fill={`url(#${id}-hatch)`} />
            <line className="coordinate-plot__bound" x1={sx(from)} x2={sx(from)} y1={sy(LIMIT)} y2={sy(-LIMIT)} />
            <line className="coordinate-plot__bound" x1={sx(to)} x2={sx(to)} y1={sy(LIMIT)} y2={sy(-LIMIT)} />
          </g>
        )}
        <path className="coordinate-plot__curve" d={curvePath(p, -LIMIT - 0.2, LIMIT + 0.2, 240)} />
      </>
    )
  }

  const labelLines = !interactive ? [equation, ...(area ? [area.text] : [])] : []
  const labelWidth = Math.max(...labelLines.map((l) => l.length), 0) * 8.6 + 20

  const svg = (
    <svg
      className="coordinate-plot__svg"
      viewBox={interactive ? `0 0 ${VIEW} ${VIEW}` : frame32(VIEW, VIEW)}
      role="img"
      aria-label={`The curve ${equation} on a grid from −${LIMIT} to ${LIMIT}.${area ? ` ${area.text}.` : ''}`}
    >
      <defs>
        <clipPath id={`${id}-plot`}>
          <rect x={sx(-LIMIT)} y={sy(LIMIT)} width={2 * LIMIT * UNIT} height={2 * LIMIT * UNIT} />
        </clipPath>
        <clipPath id={`${id}-above`}>
          <rect x={sx(-LIMIT)} y={sy(LIMIT)} width={2 * LIMIT * UNIT} height={LIMIT * UNIT} />
        </clipPath>
        <clipPath id={`${id}-below`}>
          <rect x={sx(-LIMIT)} y={sy(0)} width={2 * LIMIT * UNIT} height={LIMIT * UNIT} />
        </clipPath>
        <pattern id={`${id}-hatch`} width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line className="coordinate-plot__hatch" x1={0} x2={0} y1={0} y2={8} />
        </pattern>
      </defs>
      <rect className="coordinate-plot__paper" x={sx(-LIMIT)} y={sy(LIMIT)} width={2 * LIMIT * UNIT} height={2 * LIMIT * UNIT} />
      {grid}
      <line className="coordinate-plot__axis" x1={sx(-LIMIT)} x2={sx(LIMIT)} y1={sy(0)} y2={sy(0)} />
      <line className="coordinate-plot__axis" x1={sx(0)} x2={sx(0)} y1={sy(LIMIT)} y2={sy(-LIMIT)} />
      <g clipPath={`url(#${id}-plot)`}>{shape}</g>
      {TICKS.map((t) => (
        <g key={t} className="coordinate-plot__tick-labels">
          <text x={sx(t)} y={sy(0) + 16} textAnchor="middle">
            {formatNumber(t)}
          </text>
          <text x={sx(0) - 7} y={sy(t) + 4.5} textAnchor="end">
            {formatNumber(t)}
          </text>
        </g>
      ))}
      <text className="coordinate-plot__axis-name" x={sx(LIMIT) - 6} y={sy(0) - 8} textAnchor="end">
        x
      </text>
      <text className="coordinate-plot__axis-name" x={sx(0) + 8} y={sy(LIMIT) + 16}>
        y
      </text>
      <rect className="coordinate-plot__frame" x={sx(-LIMIT)} y={sy(LIMIT)} width={2 * LIMIT * UNIT} height={2 * LIMIT * UNIT} />
      {labelLines.length > 0 && (
        <g className="coordinate-plot__label">
          <rect x={sx(-LIMIT) + 8} y={sy(LIMIT) + 8} width={Math.min(labelWidth, 2 * LIMIT * UNIT - 16)} height={labelLines.length * 22 + 10} rx={4} />
          {labelLines.map((line, i) => (
            <text key={line} x={sx(-LIMIT) + 18} y={sy(LIMIT) + 30 + i * 22} data-line={i === 0 ? 'equation' : 'area'}>
              {line}
            </text>
          ))}
        </g>
      )}
    </svg>
  )

  if (!interactive) {
    return (
      <div className="coordinate-plot" data-mode="figure" data-family={family}>
        {svg}
      </div>
    )
  }

  const onCoefficient = (i: number) => (e: ChangeEvent<HTMLInputElement>) => {
    touch()
    const next = [...k]
    next[i] = Number(e.target.value)
    setK(next)
  }

  return (
    <div className="coordinate-plot" data-mode="interactive" data-family={family}>
      {svg}
      <div className="coordinate-plot__readout" aria-live="polite">
        <p className="coordinate-plot__equation">{equation}</p>
        {area && (
          <p className="coordinate-plot__area-text">
            {area.text}
            {area.note && <span className="coordinate-plot__note"> {area.note}</span>}
          </p>
        )}
      </div>
      <div className="coordinate-plot__fields">
        {sliders.map((s, i) => (
          <label key={s.name} className="coordinate-plot__field">
            <span>
              <em>{s.name}</em> = <strong>{formatNumber(k[i])}</strong>
            </span>
            <input
              type="range"
              min={s.min}
              max={s.max}
              step={s.step}
              value={k[i]}
              aria-valuetext={formatNumber(k[i])}
              onChange={onCoefficient(i)}
            />
          </label>
        ))}
        {showArea && family !== 'circle' && (
          <label className="coordinate-plot__field">
            <span>
              Area up to <em>x</em> = <strong>{formatNumber(to)}</strong>
            </span>
            <input
              type="range"
              min={from + 0.5}
              max={LIMIT}
              step={0.5}
              value={to}
              aria-valuetext={formatNumber(to)}
              onChange={(e) => {
                touch()
                setTo(Number(e.target.value))
              }}
            />
          </label>
        )}
      </div>
    </div>
  )
}

/** A fresh widget whenever the params or the mode change, so no state outlives the params it came from. */
export function CoordinatePlot(props: ExplorableProps) {
  return <CoordinatePlotWidget key={`${props.mode}:${JSON.stringify(props.params)}`} {...props} />
}

/** A 3:2 viewBox with a w × h drawing (from the origin) centred in it, so a figure fills a 3:2 frame exactly. */
function frame32(w: number, h: number): string {
  const width = Math.max(w, h * 1.5)
  const height = width / 1.5
  return [(w - width) / 2, (h - height) / 2, width, height].map((n) => Number(n.toFixed(2))).join(' ')
}
