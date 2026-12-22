import { useMemo, useRef, useState } from 'react'
import type { ChangeEvent, PointerEvent as ReactPointerEvent } from 'react'
import type { ExplorableProps } from '../types'
import { equalsSign, formatValue, multiply, nearestIndex, pickLabels, rulerTicks, rulerValues, type Tick } from './math'
import { readLogScaleParams } from './validate'
import './LogScale.css'

const VIEW_W = 480
const PAD_X = 22
const RULER_LEN = VIEW_W - 2 * PAD_X
const FONT = 15
const TOP_Y = 34 // the sliding ruler: 34 to 74
const EDGE = 75 // where the two rulers meet
const BOTTOM_Y = 76 // the fixed ruler: 76 to 116
const RULER_H = 40
const BRACKET_Y = 132
const TOTAL_Y = 158
const DRAW_H = 184
const CAPTION_H = 34

const TICK_LEN: Record<Tick['size'], number> = { decade: 16, major: 11, minor: 6 }

interface Drag {
  what: 'slide' | 'cursor'
  startX: number
  startPos: number
}

/**
 * Two log rulers. The top one slides: put its 1 over a on the bottom ruler, find b on the top
 * ruler with the cursor, and read a × b under it, because log a + log b = log ab.
 */
function LogScaleWidget({ params, mode, onInteract }: ExplorableProps) {
  const { max, a: startA, b: startB } = readLogScaleParams(params)
  const values = useMemo(() => rulerValues(max), [max])
  const [ia, setIa] = useState(() => nearestIndex(values, startA))
  const [ib, setIb] = useState(() => nearestIndex(values, startB))
  const [drag, setDrag] = useState<Drag | null>(null)
  const interacted = useRef(false)
  const svgRef = useRef<SVGSVGElement>(null)
  const interactive = mode === 'interactive'

  const a = values[Math.min(ia, values.length - 1)]
  const b = values[Math.min(ib, values.length - 1)]
  const ab = multiply(a, b)
  const bottomMax = multiply(max, max)
  // SVG units per unit of log10: the fixed ruler spans log10(max²).
  const k = RULER_LEN / Math.log10(bottomMax)
  const pos = (v: number) => Math.log10(v) * k
  const slideLen = pos(max)
  const slideX = pos(a)
  const cursorX = PAD_X + pos(ab)

  const layout = useMemo(() => {
    const withMinor = k * Math.log10(1.5) > 18
    const topTicks = rulerTicks(max, withMinor)
    const bottomTicks = rulerTicks(bottomMax, withMinor)
    const majors = (ticks: Tick[]) => ticks.filter((t) => t.size !== 'minor').map((t) => t.value)
    const position = (v: number) => Math.log10(v) * k
    return {
      topTicks,
      bottomTicks,
      // Label ends: the ruler bodies end 10 units past the last tick, labels stop 3 units before that.
      topLabels: new Set(pickLabels(majors(topTicks), position, FONT, position(max) + 7)),
      bottomLabels: new Set(pickLabels(majors(bottomTicks), position, FONT, position(bottomMax) + 7)),
    }
  }, [k, max, bottomMax])

  function touch() {
    if (interacted.current) return
    interacted.current = true
    onInteract?.()
  }

  function svgX(e: ReactPointerEvent): number {
    const svg = svgRef.current
    const ctm = svg && typeof svg.getScreenCTM === 'function' ? svg.getScreenCTM() : null
    if (ctm) return new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse()).x
    const rect = svg?.getBoundingClientRect()
    return (e.clientX - (rect?.left ?? 0)) * (rect && rect.width ? VIEW_W / rect.width : 1)
  }

  function dragTo(e: ReactPointerEvent) {
    if (!drag) return
    const p = drag.startPos + svgX(e) - drag.startX
    if (drag.what === 'slide') setIa(nearestIndex(values, Math.min(max, Math.max(1, 10 ** (p / k)))))
    else setIb(nearestIndex(values, Math.min(max, Math.max(1, 10 ** (p / k)))))
  }

  const handlers = (what: Drag['what']) =>
    interactive
      ? {
          onPointerDown: (e: ReactPointerEvent<SVGGElement>) => {
            e.preventDefault()
            e.currentTarget.setPointerCapture?.(e.pointerId)
            touch()
            setDrag({ what, startX: svgX(e), startPos: what === 'slide' ? pos(a) : pos(b) })
          },
          onPointerMove: dragTo,
          onPointerUp: () => setDrag(null),
          onPointerCancel: () => setDrag(null),
        }
      : {}

  function onSlider(set: (i: number) => void) {
    return (e: ChangeEvent<HTMLInputElement>) => {
      touch()
      set(Number(e.target.value))
    }
  }

  const sum = `${formatValue(a)} × ${formatValue(b)} ${equalsSign(ab)} ${formatValue(ab)}`
  const description = `Two log rulers. The top ruler's 1 sits over ${formatValue(a)} on the bottom ruler. The cursor over ${formatValue(b)} on the top ruler points to ${formatValue(ab)} on the bottom ruler: ${sum}.`
  const dragging = drag ? drag.what : undefined
  const viewH = interactive ? DRAW_H : DRAW_H + CAPTION_H

  // The product's label sits after the end of the total length, or under its end when that is too near the edge.
  const totalRight = cursorX + 10 + formatValue(ab).length * 9 + 4 <= VIEW_W

  /** Labels centred on their ticks, the last pulled inside the ruler's end. */
  const rulerLabels = (ticks: Tick[], labels: Set<number>, bodyEnd: number, y: number) =>
    ticks
      .filter((t) => labels.has(t.value) && t.size !== 'minor')
      .map((t) => {
        const x = PAD_X + pos(t.value)
        const half = (formatValue(t.value).length * FONT * 0.6) / 2
        const pastEnd = x + half > bodyEnd - 3
        return (
          <text key={t.value} className="log-scale__label" x={pastEnd ? bodyEnd - 3 : x} y={y} textAnchor={pastEnd ? 'end' : 'middle'}>
            {formatValue(t.value)}
          </text>
        )
      })

  const tickLines = (ticks: Tick[], x0: number, edge: number, dir: 1 | -1) =>
    ticks.map((t) => (
      <line
        key={t.value}
        className="log-scale__tick"
        data-size={t.size}
        x1={x0 + pos(t.value)}
        x2={x0 + pos(t.value)}
        y1={edge}
        y2={edge + dir * TICK_LEN[t.size]}
      />
    ))

  const svg = (
    <svg
      ref={svgRef}
      className="log-scale__svg"
      viewBox={interactive ? `0 0 ${VIEW_W} ${viewH}` : frame32(VIEW_W, viewH)}
      role="img"
      aria-label={description}
      data-dragging={dragging}
    >
      {/* The fixed ruler, 1 to max² */}
      <g className="log-scale__fixed">
        <rect className="log-scale__body log-scale__body--fixed" x={PAD_X - 10} y={BOTTOM_Y} width={RULER_LEN + 20} height={RULER_H} rx={3} />
        {tickLines(layout.bottomTicks, PAD_X, BOTTOM_Y, 1)}
      </g>

      {/* The sliding ruler, 1 to max, its 1 over a */}
      <g
        className="log-scale__slide"
        data-draggable={interactive ? 'true' : undefined}
        style={{ transform: `translateX(${slideX}px)` }}
        {...handlers('slide')}
      >
        <rect className="log-scale__body log-scale__body--slide" x={PAD_X - 10} y={TOP_Y} width={slideLen + 20} height={RULER_H} rx={3} />
        {tickLines(layout.topTicks, PAD_X, EDGE - 1, -1)}
      </g>

      {/* Lengths: a, then b, end to end, make ab */}
      <g className="log-scale__lengths" aria-hidden="true">
        <path className="log-scale__bracket" d={bracket(PAD_X, PAD_X + slideX, BRACKET_Y)} />
        <path className="log-scale__bracket" d={bracket(PAD_X + slideX, cursorX, BRACKET_Y)} />
        {slideX > 18 && (
          <text className="log-scale__length" x={PAD_X + slideX / 2} y={BRACKET_Y + 16} textAnchor="middle">
            {formatValue(a)}
          </text>
        )}
        {cursorX - PAD_X - slideX > 18 && (
          <text className="log-scale__length" x={(PAD_X + slideX + cursorX) / 2} y={BRACKET_Y + 16} textAnchor="middle">
            {formatValue(b)}
          </text>
        )}
        <line className="log-scale__total" x1={PAD_X} x2={cursorX} y1={TOTAL_Y} y2={TOTAL_Y} />
        <circle className="log-scale__total-end" cx={cursorX} cy={TOTAL_Y} r={3.5} />
        <text
          className="log-scale__length log-scale__length--total"
          x={totalRight ? cursorX + 10 : cursorX}
          y={totalRight ? TOTAL_Y + 5 : TOTAL_Y + 20}
          textAnchor={totalRight ? 'start' : 'end'}
        >
          {formatValue(ab)}
        </text>
      </g>

      {/* The cursor: a hairline over b on the top ruler and ab on the bottom one, under the numbers' halos */}
      <line
        className="log-scale__hairline log-scale__moves"
        style={{ transform: `translateX(${cursorX}px)` }}
        x1={0}
        x2={0}
        y1={TOP_Y - 14}
        y2={BOTTOM_Y + RULER_H + 4}
      />
      <g aria-hidden="true">
        {rulerLabels(layout.bottomTicks, layout.bottomLabels, PAD_X + RULER_LEN + 10, BOTTOM_Y + 34)}
      </g>
      <g className="log-scale__moves" style={{ transform: `translateX(${slideX}px)` }} aria-hidden="true">
        {rulerLabels(layout.topTicks, layout.topLabels, PAD_X + slideLen + 10, TOP_Y + 18)}
      </g>
      <g
        className="log-scale__cursor log-scale__moves"
        data-draggable={interactive ? 'true' : undefined}
        style={{ transform: `translateX(${cursorX}px)` }}
        {...handlers('cursor')}
      >
        {interactive && <rect className="log-scale__cursor-hit" x={-14} y={4} width={28} height={BOTTOM_Y + RULER_H - 2} />}
        {interactive && <circle className="log-scale__handle" cx={0} cy={TOP_Y - 18} r={8} />}
      </g>

      {!interactive && (
        <text className="log-scale__caption" x={VIEW_W / 2} y={DRAW_H + CAPTION_H / 2 + 4} textAnchor="middle">
          {sum}
        </text>
      )}
    </svg>
  )

  if (!interactive) {
    return (
      <div className="log-scale" data-mode="figure">
        {svg}
      </div>
    )
  }

  return (
    <div className="log-scale" data-mode="interactive">
      {svg}
      <p className="log-scale__result" aria-live="polite">
        {sum}
      </p>
      <p className="log-scale__explain">
        The length to {formatValue(a)} plus the length to {formatValue(b)} is the length to {equalsSign(ab) === '=' ? '' : 'about '}
        {formatValue(ab)}.
      </p>
      <div className="log-scale__fields">
        <label className="log-scale__field">
          <span>
            Slide the top ruler to <strong>{formatValue(a)}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={values.length - 1}
            step={1}
            value={ia}
            aria-valuetext={formatValue(a)}
            onChange={onSlider(setIa)}
          />
        </label>
        <label className="log-scale__field">
          <span>
            Move the cursor to <strong>{formatValue(b)}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={values.length - 1}
            step={1}
            value={ib}
            aria-valuetext={formatValue(b)}
            onChange={onSlider(setIb)}
          />
        </label>
      </div>
    </div>
  )
}

/** A thin bracket from x1 to x2 hanging under a line at y. */
function bracket(x1: number, x2: number, y: number): string {
  return `M${x1} ${y - 5}V${y}H${x2}V${y - 5}`
}

/** A fresh widget whenever the params or the mode change, so no state outlives the params it came from. */
export function LogScale(props: ExplorableProps) {
  return <LogScaleWidget key={`${props.mode}:${JSON.stringify(props.params)}`} {...props} />
}

/** A 3:2 viewBox with a w × h drawing (from the origin) centred in it, so a figure fills a 3:2 frame exactly. */
function frame32(w: number, h: number): string {
  const width = Math.max(w, h * 1.5)
  const height = width / 1.5
  return [(w - width) / 2, (h - height) / 2, width, height].map((n) => Number(n.toFixed(2))).join(' ')
}
