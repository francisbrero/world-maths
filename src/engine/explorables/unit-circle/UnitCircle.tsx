import { useId, useRef, useState, type PointerEvent } from 'react'
import { IconButton } from '../../ui'
import { figureViewBox } from '../figureViewBox'
import type { ExplorableProps } from '../types'
import { formatAngle, formatHalfChord, halfChord, readParams, tableAngles, toRadians } from './maths'
import './UnitCircle.css'

const W = 440
const H = 268
const O = { x: 120, y: 144 }
const R = 104
/** The plot of the half-chord against the angle, on the right, on the circle's scale. */
const PLOT = { left: 316, right: 428 }

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

/** Turn an angle; watch sine as a half-chord, and fill in a sine table. */
export function UnitCircle({ params, mode, onInteract }: ExplorableProps) {
  const p = readParams(params)
  const angles = tableAngles(p.step)
  const indexOf = (a: number) => Math.round(a / p.step)
  const [angle, setAngle] = useState(p.angle)
  const [visited, setVisited] = useState(() => new Set(p.angle > 0 ? [indexOf(p.angle)] : []))
  const touched = useRef(false)
  const sliderId = useId()
  const figure = mode === 'figure'

  const choose = (a: number) => {
    const next = clamp(Math.round(a / p.step), 0, angles.length) * p.step
    const snapped = indexOf(next) === angles.length ? 90 : next
    if (snapped === angle) return
    setAngle(snapped)
    if (snapped > 0) setVisited((v) => (v.has(indexOf(snapped)) ? v : new Set(v).add(indexOf(snapped))))
    if (!touched.current) {
      touched.current = true
      onInteract?.()
    }
  }

  const value = halfChord(angle, p.radius)
  const shown = formatHalfChord(value, p.radius)
  const name = p.radius === 1 ? 'sin θ' : 'R sin θ'
  // In figure mode, the table is drawn filled up to the angle shown.
  const filled = figure ? new Set(angles.map((_, i) => i + 1).filter((i) => i * p.step <= angle + 1e-9)) : visited

  const drawing = (
    <Drawing
      angle={angle}
      step={p.step}
      angles={angles}
      filled={filled}
      label={name}
      radius={p.radius}
      onPick={figure ? undefined : choose}
      description={`A circle with the angle θ = ${formatAngle(angle)} at its centre. The half-chord, ${name}, is half of the chord under the angle 2θ; it is ${shown}${
        p.radius === 1 ? '' : ` for a radius of ${p.radius}`
      }.`}
    />
  )

  if (figure) {
    return (
      <div className="unit-circle" data-mode="figure">
        {drawing}
      </div>
    )
  }

  return (
    <div className="unit-circle" data-mode="interactive">
      {drawing}
      <dl className="unit-circle__readout">
        <div>
          <dt>θ</dt>
          <dd>{formatAngle(angle)}</dd>
        </div>
        <div data-accent>
          <dt>{name}</dt>
          <dd>{shown}</dd>
        </div>
        {p.radius !== 1 && (
          <div>
            <dt>R</dt>
            <dd>{p.radius}</dd>
          </div>
        )}
      </dl>
      <p className="unit-circle__sr" aria-live="polite" aria-atomic="true">
        {formatAngle(angle)}: {name} is {shown}.{p.showTable ? ` Table: ${visited.size} of ${angles.length} filled.` : ''}
      </p>
      <div className="unit-circle__controls">
        <label className="unit-circle__label" htmlFor={sliderId}>
          Angle
        </label>
        <div className="unit-circle__slider-row">
          <IconButton label="Smaller angle" variant="secondary" size="sm" disabled={angle <= 0} onClick={() => choose(angle - p.step)}>
            −
          </IconButton>
          <input
            id={sliderId}
            className="unit-circle__slider"
            type="range"
            min={0}
            max={90}
            step={p.step}
            value={angle}
            aria-valuetext={formatAngle(angle)}
            onChange={(e) => choose(Number(e.target.value))}
          />
          <IconButton label="Larger angle" variant="secondary" size="sm" disabled={angle >= 90} onClick={() => choose(angle + p.step)}>
            +
          </IconButton>
        </div>
      </div>
      {p.showTable && (
        <section className="unit-circle__table" aria-label="Sine table">
          <p className="unit-circle__table-title">
            Table of {name}: {visited.size} of {angles.length} filled
          </p>
          <ol className="unit-circle__rows">
            {angles.map((a, i) => {
              const known = visited.has(i + 1)
              return (
                <li key={a} data-current={i + 1 === indexOf(angle) ? '' : undefined} data-known={known ? '' : undefined}>
                  <span className="unit-circle__row-angle">{formatAngle(a)}</span>
                  <span className="unit-circle__row-value">{known ? formatHalfChord(halfChord(a, p.radius), p.radius) : '?'}</span>
                </li>
              )
            })}
          </ol>
        </section>
      )}
    </div>
  )
}

interface DrawingProps {
  angle: number
  step: number
  angles: number[]
  filled: Set<number>
  label: string
  radius: number
  description: string
  onPick?: (angle: number) => void
}

function Drawing({ angle, step, angles, filled, label, radius, description, onPick }: DrawingProps) {
  const t = toRadians(angle)
  const P = { x: O.x + R * Math.cos(t), y: O.y - R * Math.sin(t) }
  const Q = { x: P.x, y: O.y + R * Math.sin(t) }
  const plotX = (a: number) => PLOT.left + (a / 90) * (PLOT.right - PLOT.left)
  const plotY = (a: number) => O.y - R * halfChord(a)
  const curve: string[] = []
  for (let a = 0; a <= 90; a += 1.5) curve.push(`${plotX(a).toFixed(1)},${plotY(a).toFixed(1)}`)
  const arcR = 30
  const big = angle > 180 ? 1 : 0
  const arc = `M ${O.x + arcR} ${O.y} A ${arcR} ${arcR} 0 ${big} 0 ${O.x + arcR * Math.cos(t)} ${O.y - arcR * Math.sin(t)}`
  const bow = `M ${Q.x} ${Q.y} A ${R} ${R} 0 0 0 ${P.x} ${P.y}`
  const mid = toRadians(angle / 2)

  const pick = (e: PointerEvent<SVGElement>, from: 'circle' | 'plot') => {
    const svg = (e.currentTarget as SVGElement).ownerSVGElement
    if (!svg || !onPick) return
    const box = svg.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * W
    const y = ((e.clientY - box.top) / box.height) * H
    if (from === 'plot') onPick(((x - PLOT.left) / (PLOT.right - PLOT.left)) * 90)
    else onPick(clamp((Math.atan2(O.y - y, x - O.x) * 180) / Math.PI, 0, 90))
  }
  const handlers = (from: 'circle' | 'plot') =>
    onPick
      ? {
          onPointerDown: (e: PointerEvent<SVGElement>) => {
            e.currentTarget.setPointerCapture?.(e.pointerId)
            pick(e, from)
          },
          onPointerMove: (e: PointerEvent<SVGElement>) => e.buttons && pick(e, from),
        }
      : {}

  return (
    <svg className="unit-circle__drawing" viewBox={onPick ? `0 0 ${W} ${H}` : figureViewBox(0, 0, W, H)} role="img" aria-label={description}>
      <circle className="unit-circle__circle" cx={O.x} cy={O.y} r={R} />
      <line className="unit-circle__axis" x1={O.x - R} y1={O.y} x2={PLOT.right} y2={O.y} />
      {angle > 0 && <path className="unit-circle__bow" d={bow} />}
      <line className="unit-circle__chord" x1={Q.x} y1={Q.y} x2={P.x} y2={O.y} />
      <line className="unit-circle__radius" x1={O.x} y1={O.y} x2={P.x} y2={P.y} />
      <line className="unit-circle__radius" x1={O.x} y1={O.y} x2={Q.x} y2={Q.y} data-faint />
      {angle > 0 && <path className="unit-circle__angle" d={arc} />}
      {/* Past 60° the wedge is too narrow for θ: it moves to the foot of the half-chord. */}
      <text
        className="unit-circle__label"
        x={angle > 60 ? P.x + 8 : O.x + 40 * Math.cos(mid) + 4}
        y={angle > 60 ? O.y - 6 : O.y - 40 * Math.sin(mid) + 6}
      >
        θ
      </text>
      <text
        className="unit-circle__label"
        data-muted
        x={O.x + (R / 2) * Math.cos(t) - 14 * Math.sin(t)}
        y={O.y - (R / 2) * Math.sin(t) - 14 * Math.cos(t) + 5}
        textAnchor="middle"
      >
        {radius === 1 ? '1' : 'R'}
      </text>
      <line className="unit-circle__half-chord" x1={P.x} y1={P.y} x2={P.x} y2={O.y} />
      {angle >= 8 && (
        <text className="unit-circle__label" data-accent x={P.x + 8} y={(P.y + O.y) / 2 + 5}>
          {label}
        </text>
      )}
      <circle className="unit-circle__point" cx={Q.x} cy={Q.y} r={3.5} data-faint />
      <circle className="unit-circle__point" cx={O.x} cy={O.y} r={3} />

      <line className="unit-circle__guide" x1={P.x} y1={P.y} x2={plotX(angle)} y2={P.y} />
      <line className="unit-circle__plot-axis" x1={PLOT.left} y1={O.y - R - 8} x2={PLOT.left} y2={O.y} />
      <polyline className="unit-circle__curve" points={curve.join(' ')} />
      {angles.map((a, i) =>
        filled.has(i + 1) ? <circle key={a} className="unit-circle__dot" cx={plotX(a)} cy={plotY(a)} r={2.75} /> : null,
      )}
      <circle className="unit-circle__dot" data-current cx={plotX(angle)} cy={plotY(angle)} r={4.5} />
      <text className="unit-circle__tick" x={PLOT.left} y={O.y + 18} textAnchor="middle">
        0°
      </text>
      <text className="unit-circle__tick" x={PLOT.right} y={O.y + 18} textAnchor="middle">
        90°
      </text>
      <text className="unit-circle__tick" x={PLOT.left} y={O.y - R - 14} textAnchor="middle">
        {radius === 1 ? '1' : 'R'}
      </text>
      <text className="unit-circle__tick" data-title x={(PLOT.left + PLOT.right) / 2} y={O.y + 38} textAnchor="middle">
        {`${label}, every ${formatAngle(step)}`}
      </text>

      {onPick && (
        <>
          <path
            className="unit-circle__hit"
            d={`M ${O.x} ${O.y} L ${O.x + R + 26} ${O.y} A ${R + 26} ${R + 26} 0 0 0 ${O.x} ${O.y - R - 26} Z`}
            {...handlers('circle')}
          />
          <rect
            className="unit-circle__hit"
            x={PLOT.left - 10}
            y={O.y - R - 14}
            width={PLOT.right - PLOT.left + 20}
            height={R + 24}
            {...handlers('plot')}
          />
        </>
      )}
      <circle className="unit-circle__handle" data-interactive={onPick ? '' : undefined} cx={P.x} cy={P.y} r={onPick ? 9 : 5} />
    </svg>
  )
}
