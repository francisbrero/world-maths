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
import { FIGURE_FRAME, INTERACTIVE_FRAME, toSvgX, toSvgY, type PlotFrame } from './frame'
import { readCoordinatePlotParams } from './validate'
import './CoordinatePlot.css'

function curvePath(frame: PlotFrame, poly: number[], from: number, to: number, steps: number): string {
  const points: string[] = []
  for (let i = 0; i <= steps; i++) {
    const x = from + ((to - from) * i) / steps
    const y = Math.max(-20, Math.min(20, evaluate(poly, x)))
    points.push(`${toSvgX(frame, x).toFixed(2)} ${toSvgY(frame, y).toFixed(2)}`)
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
  // Interactive: the square −5 to 5 grid. Figure: a wider window that fills the 3:2 frame.
  const frame = interactive ? INTERACTIVE_FRAME : FIGURE_FRAME
  const { xMax, yMax, unit, text: size } = frame
  const sx = (x: number) => toSvgX(frame, x)
  const sy = (y: number) => toSvgY(frame, y)
  const plot = { x: sx(-xMax), y: sy(yMax), width: 2 * xMax * unit, height: 2 * yMax * unit }
  const gridRange =
    xMax === yMax
      ? `from −${formatNumber(xMax)} to ${formatNumber(xMax)}`
      : `from x = −${formatNumber(xMax)} to ${formatNumber(xMax)} and y = −${formatNumber(yMax)} to ${formatNumber(yMax)}`

  function touch() {
    if (interacted.current) return
    interacted.current = true
    onInteract?.()
  }

  const equation = formatEquation(family, k)
  const area = showArea ? areaText(family, k, from, to) : null
  const poly = family === 'circle' ? null : polynomial(family, k)

  const grid = []
  for (let i = -Math.floor(xMax); i <= xMax; i++) {
    if (i !== 0) grid.push(<line key={`v${i}`} className="coordinate-plot__grid" x1={sx(i)} x2={sx(i)} y1={sy(yMax)} y2={sy(-yMax)} />)
  }
  for (let i = -Math.floor(yMax); i <= yMax; i++) {
    if (i !== 0) grid.push(<line key={`h${i}`} className="coordinate-plot__grid" x1={sx(-xMax)} x2={sx(xMax)} y1={sy(i)} y2={sy(i)} />)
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
          r={r * unit}
        />
        <circle className="coordinate-plot__centre" cx={sx(h)} cy={sy(kk)} r={3.5} />
      </>
    )
  } else {
    const p = poly as number[]
    const region = `M${sx(from)} ${sy(0)}${curvePath(frame, p, from, to, 120).replace('M', 'L')}L${sx(to)} ${sy(0)}Z`
    shape = (
      <>
        {showArea && (
          <g className="coordinate-plot__area">
            <path className="coordinate-plot__area-above" d={region} clipPath={`url(#${id}-above)`} />
            <path className="coordinate-plot__area-below" d={region} clipPath={`url(#${id}-below)`} fill={`url(#${id}-hatch)`} />
            <line className="coordinate-plot__bound" x1={sx(from)} x2={sx(from)} y1={sy(yMax)} y2={sy(-yMax)} />
            <line className="coordinate-plot__bound" x1={sx(to)} x2={sx(to)} y1={sy(yMax)} y2={sy(-yMax)} />
          </g>
        )}
        <path className="coordinate-plot__curve" d={curvePath(frame, p, -xMax - 0.2, xMax + 0.2, 240)} />
      </>
    )
  }

  const labelLines = !interactive ? [equation, ...(area ? [area.text] : [])] : []
  const labelWidth = Math.max(...labelLines.map((l) => l.length), 0) * 0.54 * size.equation + 20
  const lineHeight = size.equation + 6

  const svg = (
    <svg
      className="coordinate-plot__svg"
      viewBox={`0 0 ${frame.width} ${frame.height}`}
      role="img"
      aria-label={`The curve ${equation} on a grid ${gridRange}.${area ? ` ${area.text}.` : ''}`}
    >
      <defs>
        <clipPath id={`${id}-plot`}>
          <rect {...plot} />
        </clipPath>
        <clipPath id={`${id}-above`}>
          <rect x={plot.x} y={plot.y} width={plot.width} height={plot.height / 2} />
        </clipPath>
        <clipPath id={`${id}-below`}>
          <rect x={plot.x} y={sy(0)} width={plot.width} height={plot.height / 2} />
        </clipPath>
        <pattern id={`${id}-hatch`} width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line className="coordinate-plot__hatch" x1={0} x2={0} y1={0} y2={8} />
        </pattern>
      </defs>
      <rect className="coordinate-plot__paper" {...plot} />
      {grid}
      <line className="coordinate-plot__axis" x1={sx(-xMax)} x2={sx(xMax)} y1={sy(0)} y2={sy(0)} />
      <line className="coordinate-plot__axis" x1={sx(0)} x2={sx(0)} y1={sy(yMax)} y2={sy(-yMax)} />
      <g clipPath={`url(#${id}-plot)`}>{shape}</g>
      <g className="coordinate-plot__tick-labels" style={{ fontSize: size.tick }}>
        {frame.ticksX.map((t) => (
          <text key={`x${t}`} x={sx(t)} y={sy(0) + size.tick * 1.23} textAnchor="middle">
            {formatNumber(t)}
          </text>
        ))}
        {frame.ticksY.map((t) => (
          <text key={`y${t}`} x={sx(0) - size.tick * 0.54} y={sy(t) + size.tick * 0.35} textAnchor="end">
            {formatNumber(t)}
          </text>
        ))}
      </g>
      <text className="coordinate-plot__axis-name" style={{ fontSize: size.axis }} x={sx(xMax) - 6} y={sy(0) - 8} textAnchor="end">
        x
      </text>
      <text className="coordinate-plot__axis-name" style={{ fontSize: size.axis }} x={sx(0) + 8} y={sy(yMax) + size.axis * 1.07}>
        y
      </text>
      <rect className="coordinate-plot__frame" {...plot} />
      {labelLines.length > 0 && (
        <g className="coordinate-plot__label">
          <rect x={plot.x + 8} y={plot.y + 8} width={Math.min(labelWidth, plot.width - 16)} height={labelLines.length * lineHeight + 10} rx={4} />
          {labelLines.map((line, i) => (
            <text
              key={line}
              x={plot.x + 18}
              y={plot.y + 8 + lineHeight + i * lineHeight}
              style={{ fontSize: i === 0 ? size.equation : size.area }}
              data-line={i === 0 ? 'equation' : 'area'}
            >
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
