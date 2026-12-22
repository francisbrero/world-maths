import { useId, useRef, useState } from 'react'
import { Button } from '../../ui'
import { figureViewBox } from '../figureViewBox'
import type { ExplorableProps } from '../types'
import { bounds, polygonPoints, readParams, settledDigits, shownBounds } from './maths'
import './PolygonSqueeze.css'

const CENTRE = 160
/** The drawing is wider than the circle: a lens on the right magnifies the squeeze. */
const WIDTH = 440
const LENS = { x: 384, y: 84, r: 50 }
/** In the lens, the outside corner and the inside edge sit this far apart. */
const LENS_GAP = 40
/** The outside polygon's corners reach this far at the fewest sides. */
const REACH = 148
/** Past this many sides the polygon is drawn with this many: at this size the difference is far under a pixel. */
const DRAWN_SIDES_MAX = 1024
/** A slider over more than this many values moves on a log scale. */
const LINEAR_RANGE_MAX = 300
const LOG_STEPS = 1000

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

/** Inside a circle of diameter 1, regular polygons inside and outside squeeze π between their perimeters. */
export function PolygonSqueeze({ params, mode, onInteract }: ExplorableProps) {
  const p = readParams(params)
  const [sides, setSides] = useState(p.sides)
  // Where the slider's thumb sits; null after a button moved the value. On a log scale it keeps
  // the thumb where it was dragged, instead of snapping it to the value and bouncing.
  const [sliderPosition, setSliderPosition] = useState<number | null>(null)
  const touched = useRef(false)
  const sliderId = useId()

  const radius = REACH * Math.cos(Math.PI / p.minSides)
  const shown = shownBounds(sides)
  const settled = settledDigits(shown.lower, shown.upper)
  const figure = mode === 'figure'
  // Crop to the widest outside polygon (at the fewest sides) and the lens, plus a margin.
  const reach = outsideReach(p.minSides, p.maxSides, radius)
  const top = Math.min(CENTRE - reach - 12, LENS.y - LENS.r - 6)
  const bottom = CENTRE + reach + (figure ? 48 : 12)

  const drawing = (
    <svg
      className="polygon-squeeze__drawing"
      viewBox={figure ? figureViewBox(0, top, WIDTH, bottom - top) : `0 ${top} ${WIDTH} ${bottom - top}`}
      role="img"
      aria-label={`A circle with a regular ${sides}-sided polygon inside it and another outside it. ${shown.lower} < π < ${shown.upper}`}
    >
      <Polygons sides={sides} radius={radius} />
      <Lens sides={sides} radius={radius} />
      {figure && (
        <text className="polygon-squeeze__caption" x={WIDTH / 2} y={bottom - 14} textAnchor="middle">
          {`${sides} sides: ${shown.lower} < π < ${shown.upper}`}
        </text>
      )}
    </svg>
  )

  if (figure) {
    return (
      <div className="polygon-squeeze" data-mode="figure">
        {drawing}
      </div>
    )
  }

  const logScale = p.maxSides - p.minSides > LINEAR_RANGE_MAX
  const ratio = Math.log(p.maxSides / p.minSides)
  const toSlider = (n: number) => (logScale ? Math.round((LOG_STEPS * Math.log(n / p.minSides)) / ratio) : n)
  const fromSlider = (v: number) => (logScale ? Math.round(p.minSides * Math.exp((v / LOG_STEPS) * ratio)) : v)
  const sliderValue = sliderPosition !== null && fromSlider(sliderPosition) === sides ? sliderPosition : toSlider(sides)

  const choose = (n: number) => {
    const next = clamp(Math.round(n), p.minSides, p.maxSides)
    if (next === sides) return
    setSides(next)
    if (!touched.current) {
      touched.current = true
      onInteract?.()
    }
  }

  return (
    <div className="polygon-squeeze" data-mode="interactive">
      {drawing}
      <NumberLine sides={sides} minSides={p.minSides} />
      <div className="polygon-squeeze__readout">
        <p className="polygon-squeeze__sides">
          <strong>{sides}</strong> sides
        </p>
        <dl className="polygon-squeeze__legend">
          <div>
            <dt>
              <span className="polygon-squeeze__swatch" data-line="inside" aria-hidden="true" />
              Inside perimeter
            </dt>
            <dd>{shown.lower}</dd>
          </div>
          <div>
            <dt>
              <span className="polygon-squeeze__swatch" data-line="circle" aria-hidden="true" />
              Circle, 1 across
            </dt>
            <dd>π</dd>
          </div>
          <div>
            <dt>
              <span className="polygon-squeeze__swatch" data-line="outside" aria-hidden="true" />
              Outside perimeter
            </dt>
            <dd>{shown.upper}</dd>
          </div>
        </dl>
        <p className="polygon-squeeze__settled">
          {settled.includes('.') ? (
            <>
              Both start <mark>{settled}</mark>, so π = {settled}…
            </>
          ) : (
            <>π is somewhere in between.</>
          )}
        </p>
        <p className="polygon-squeeze__sr" aria-live="polite" aria-atomic="true">
          {sides} sides: π is between {shown.lower} and {shown.upper}.
        </p>
      </div>
      <div className="polygon-squeeze__controls">
        <label className="polygon-squeeze__label" htmlFor={sliderId}>
          Sides
        </label>
        <div className="polygon-squeeze__slider-row">
          <Button
            variant="secondary"
            size="sm"
            aria-label="Halve the sides"
            disabled={sides % 2 === 1 || sides / 2 < p.minSides}
            onClick={() => choose(sides / 2)}
          >
            ÷2
          </Button>
          <input
            id={sliderId}
            className="polygon-squeeze__slider"
            type="range"
            min={toSlider(p.minSides)}
            max={toSlider(p.maxSides)}
            step={1}
            value={sliderValue}
            aria-valuetext={`${sides} sides`}
            onChange={(e) => {
              const position = Number(e.target.value)
              const step = position - sliderValue
              let next = fromSlider(position)
              // On the log scale one arrow step can round back to the same value: move by one instead,
              // and snap the thumb to it so the next step goes on from there.
              if (next === sides && Math.abs(step) === 1) next = sides + step
              setSliderPosition(next === fromSlider(position) ? position : toSlider(next))
              choose(next)
            }}
          />
          <Button
            variant="secondary"
            size="sm"
            aria-label="Double the sides"
            disabled={sides * 2 > p.maxSides}
            onClick={() => choose(sides * 2)}
          >
            ×2
          </Button>
        </div>
        {p.marks.length > 0 && (
          <div className="polygon-squeeze__marks" role="group" aria-label="Jump to">
            {p.marks.map((m) => (
              <Button
                key={m}
                variant={m === sides ? 'primary' : 'secondary'}
                size="sm"
                aria-pressed={m === sides}
                aria-label={`${m} sides`}
                onClick={() => choose(m)}
              >
                {m}
              </Button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * How far above or below the centre the outside polygon reaches, at any side
 * count the player can pick (an odd count can reach further than a smaller
 * even one). Past 200 sides the polygon is within a hair of the circle.
 */
function outsideReach(minSides: number, maxSides: number, radius: number): number {
  let reach = radius
  for (let sides = minSides; sides <= Math.min(maxSides, 200); sides++) {
    const corner = radius / Math.cos(Math.PI / sides)
    for (let k = 0; k < sides; k++) reach = Math.max(reach, Math.abs(corner * Math.sin(-Math.PI / 2 + ((2 * k + 1) * Math.PI) / sides)))
  }
  return reach
}

function Polygons({ sides, radius }: { sides: number; radius: number }) {
  const drawn = Math.min(sides, DRAWN_SIDES_MAX)
  const outside = radius / Math.cos(Math.PI / drawn)
  return (
    <g>
      <polygon className="polygon-squeeze__outside" points={polygonPoints(drawn, outside, CENTRE, CENTRE, true)} />
      <circle className="polygon-squeeze__circle" cx={CENTRE} cy={CENTRE} r={radius} />
      <polygon className="polygon-squeeze__inside" points={polygonPoints(drawn, radius, CENTRE, CENTRE)} />
      <line className="polygon-squeeze__diameter" x1={CENTRE - radius} y1={CENTRE} x2={CENTRE + radius} y2={CENTRE} />
      <text className="polygon-squeeze__diameter-label" x={CENTRE} y={CENTRE - 8} textAnchor="middle">
        1
      </text>
    </g>
  )
}

/**
 * A magnifier on the spot where the three lines are furthest apart: an outside
 * corner, the circle, and the middle of an inside edge. The zoom grows with
 * the sides so the gap stays visible, and its label says by how much.
 */
function Lens({ sides, radius }: { sides: number; radius: number }) {
  const clipId = useId()
  const half = Math.PI / sides
  const phi = -Math.PI / 2 + half
  const cos = Math.cos(half)
  const outerCorner = radius / cos - radius
  const innerEdge = radius * cos - radius
  const zoom = Math.max(1, LENS_GAP / (outerCorner - innerEdge))
  const middle = (outerCorner + innerEdge) / 2
  // Lens coordinates: along the circle to the right, away from the centre up.
  const toLens = (angle: number, r: number) => {
    const x = r * Math.cos(angle)
    const y = r * Math.sin(angle)
    const along = -x * Math.sin(phi) + y * Math.cos(phi)
    const out = x * Math.cos(phi) + y * Math.sin(phi) - radius - middle
    return `${(LENS.x + along * zoom).toFixed(2)},${(LENS.y - out * zoom).toFixed(2)}`
  }
  const reach = (1.3 * LENS.r) / zoom / radius
  const arc: string[] = []
  for (let i = 0; i <= 32; i++) arc.push(toLens(phi - reach + (2 * reach * i) / 32, radius))
  const inner = [toLens(phi - half, radius), toLens(phi + half, radius)]
  const outer = [toLens(phi - half, radius), toLens(phi, radius / cos), toLens(phi + half, radius)]
  const spot = { x: CENTRE + radius * Math.cos(phi), y: CENTRE + radius * Math.sin(phi) }
  const toward = Math.atan2(LENS.y - spot.y, LENS.x - spot.x)
  const label = zoom >= 1e6 ? `${Math.round(zoom / 1e6).toLocaleString('en-US')} million` : Math.round(zoom).toLocaleString('en-US')
  return (
    <g className="polygon-squeeze__lens">
      <clipPath id={clipId}>
        <circle cx={LENS.x} cy={LENS.y} r={LENS.r} />
      </clipPath>
      <circle className="polygon-squeeze__spot" cx={spot.x} cy={spot.y} r={7} />
      <line
        className="polygon-squeeze__leader"
        x1={spot.x + 7 * Math.cos(toward)}
        y1={spot.y + 7 * Math.sin(toward)}
        x2={LENS.x - LENS.r * Math.cos(toward)}
        y2={LENS.y - LENS.r * Math.sin(toward)}
      />
      <circle className="polygon-squeeze__lens-glass" cx={LENS.x} cy={LENS.y} r={LENS.r} />
      <g clipPath={`url(#${CSS.escape(clipId)})`}>
        <polyline className="polygon-squeeze__outside" points={outer.join(' ')} />
        <polyline className="polygon-squeeze__circle" points={arc.join(' ')} />
        <polyline className="polygon-squeeze__inside" points={inner.join(' ')} />
      </g>
      <circle className="polygon-squeeze__lens-rim" cx={LENS.x} cy={LENS.y} r={LENS.r} />
      <text className="polygon-squeeze__lens-label" x={LENS.x} y={LENS.y + LENS.r + 20} textAnchor="middle">
        zoom
      </text>
      <text className="polygon-squeeze__lens-label" x={LENS.x} y={LENS.y + LENS.r + 37} textAnchor="middle">
        {`×${label}`}
      </text>
    </g>
  )
}

const LINE_W = 320
const LINE_H = 64
const LINE_PAD = 16

/** π on a number line, with the bracket the two perimeters make round it. */
function NumberLine({ sides, minSides }: { sides: number; minSides: number }) {
  const widest = bounds(minSides)
  // The epsilon keeps a bound of exactly 3 (computed as 2.9999999999999996) at 3.0.
  const lo = Math.floor(widest.lower * 10 + 1e-9) / 10
  const hi = Math.min(Math.ceil(widest.upper * 10 - 1e-9) / 10, lo + 3)
  const x = (v: number) => LINE_PAD + ((clamp(v, lo, hi) - lo) / (hi - lo)) * (LINE_W - 2 * LINE_PAD)
  const { lower, upper } = bounds(sides)
  const labelEvery = hi - lo > 1 ? 5 : 1
  const ticks: number[] = []
  for (let k = Math.round(lo * 10); k <= Math.round(hi * 10); k++) ticks.push(k)
  const axisY = 40
  return (
    <svg className="polygon-squeeze__line" viewBox={`0 0 ${LINE_W} ${LINE_H}`} aria-hidden="true">
      <line className="polygon-squeeze__axis" x1={LINE_PAD} y1={axisY} x2={LINE_W - LINE_PAD} y2={axisY} />
      {ticks.map((k) => (
        <g key={k}>
          <line className="polygon-squeeze__tick" x1={x(k / 10)} y1={axisY} x2={x(k / 10)} y2={axisY + (k % labelEvery === 0 ? 7 : 4)} />
          {k % labelEvery === 0 && (
            <text className="polygon-squeeze__tick-label" x={x(k / 10)} y={axisY + 20} textAnchor="middle">
              {(k / 10).toFixed(1)}
            </text>
          )}
        </g>
      ))}
      <rect
        className="polygon-squeeze__bracket"
        x={x(lower)}
        y={axisY - 9}
        width={Math.max(1.5, x(upper) - x(lower))}
        height={18}
      />
      <line className="polygon-squeeze__pi" x1={x(Math.PI)} y1={axisY - 14} x2={x(Math.PI)} y2={axisY + 9} />
      <text className="polygon-squeeze__pi-label" x={x(Math.PI)} y={axisY - 18} textAnchor="middle">
        π
      </text>
    </svg>
  )
}
