import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Button, IconButton } from '../../ui'
import type { ExplorableProps } from '../types'
import {
  PRESETS,
  angleMark,
  equilateral,
  readTriangle,
  side,
  tryMove,
  type Point,
  type Surface,
  type Triangle,
} from './geometry'
import { readSurfaces } from './params'
import './AngleSum.css'

const SIZE = 320
const MID = SIZE / 2
/** Svg units per model unit: the disc's radius, or half the flat sheet. */
const SCALE = 144
const CORNERS = ['A', 'B', 'C'] as const
const STEP = 0.05

const NAMES: Record<Surface, string> = { flat: 'Flat paper', hyperbolic: 'Hyperbolic disc', sphere: 'Sphere' }
const ON: Record<Surface, string> = { flat: 'on flat paper', hyperbolic: 'on a hyperbolic disc', sphere: 'on a sphere' }

/** The still drawing's triangles: big enough on the curved surfaces that the sum is clearly off 180°. */
const FIGURE: Record<Surface, Triangle> = {
  flat: PRESETS.flat[0],
  hyperbolic: equilateral(0.74, 0.2),
  sphere: equilateral(0.82, 0.2),
}

const svgPoint = (p: Point) => ({ x: MID + p.x * SCALE, y: MID + p.y * SCALE })
const fmt = (n: number) => n.toFixed(1)

/** A viewBox around the given box, grown to 3:2 about its centre, so the figure fills a 3:2 frame exactly (no letterbox shifts a tap question's hotspots). */
function frame32(x: number, y: number, w: number, h: number): string {
  const [W, H] = w / h > 1.5 ? [w, w / 1.5] : [h * 1.5, h]
  return `${fmt(x - (W - w) / 2)} ${fmt(y - (H - h) / 2)} ${fmt(W)} ${fmt(H)}`
}

function pathOf(points: Point[], close = false): string {
  const d = points.map((p, i) => {
    const s = svgPoint(p)
    return `${i ? 'L' : 'M'}${fmt(s.x)} ${fmt(s.y)}`
  })
  return d.join(' ') + (close ? ' Z' : '')
}

/** Faint lines that say which surface this is: ruled paper, disc geodesics, or a globe's graticule. */
function Backdrop({ surface }: { surface: Surface }) {
  if (surface === 'flat') {
    const lines = Array.from({ length: 11 }, (_, i) => MID - SCALE + 12 + i * 26)
    return (
      <g className="angle-sum__backdrop">
        <rect className="angle-sum__ground" x={MID - SCALE - 6} y={MID - SCALE - 6} width={2 * SCALE + 12} height={2 * SCALE + 12} rx={4} />
        {lines.map((y) => (
          <line key={y} className="angle-sum__faint" x1={MID - SCALE} x2={MID + SCALE} y1={y} y2={y} />
        ))}
      </g>
    )
  }
  const faint: Point[][] = []
  if (surface === 'hyperbolic') {
    // Geodesics between points just inside the rim: arcs that meet it at right angles.
    const rim = (deg: number) => ({ x: 0.998 * Math.cos((deg * Math.PI) / 180), y: 0.998 * Math.sin((deg * Math.PI) / 180) })
    for (const [from, to] of [[200, 290], [300, 40], [60, 150], [160, 250], [250, 340], [20, 110], [100, 200]]) {
      faint.push(side('hyperbolic', rim(from), rim(to), 48))
    }
  } else {
    // A globe with its pole tipped towards the viewer: the front halves of a few parallels and meridians.
    const pole = [0, -0.55, 0.835]
    const n = Math.hypot(...pole)
    const N = pole.map((v) => v / n)
    const E1 = [1, 0, 0]
    const E2 = [N[1] * E1[2] - N[2] * E1[1], N[2] * E1[0] - N[0] * E1[2], N[0] * E1[1] - N[1] * E1[0]]
    const at = (a: number[], b: number[], c: number[], ka: number, kb: number, kc: number) => [0, 1, 2].map((i) => a[i] * ka + b[i] * kb + c[i] * kc)
    const curve = (f: (t: number) => number[]) => {
      let run: Point[] = []
      for (let i = 0; i <= 72; i += 1) {
        const v = f((i / 72) * 2 * Math.PI)
        if (v[2] > 0) run.push({ x: v[0], y: v[1] })
        else if (run.length) {
          faint.push(run)
          run = []
        }
      }
      if (run.length) faint.push(run)
    }
    for (const lat of [-60, -30, 0, 30, 60]) {
      const phi = (lat * Math.PI) / 180
      curve((t) => at(E1, E2, N, Math.cos(phi) * Math.cos(t), Math.cos(phi) * Math.sin(t), Math.sin(phi)))
    }
    for (const lon of [0, 30, 60, 90, 120, 150]) {
      const l = (lon * Math.PI) / 180
      curve((t) => at(E1, E2, N, Math.sin(t) * Math.cos(l), Math.sin(t) * Math.sin(l), Math.cos(t)))
    }
  }
  return (
    <g className="angle-sum__backdrop">
      <circle className="angle-sum__ground" cx={MID} cy={MID} r={SCALE} />
      {faint.map((points, i) => (
        <path key={i} className="angle-sum__faint" d={pathOf(points)} />
      ))}
      <circle className="angle-sum__rim" cx={MID} cy={MID} r={SCALE} />
    </g>
  )
}

/** One surface with its triangle, angle marks and angle labels. */
function Drawing({ surface, triangle, parts }: { surface: Surface; triangle: Triangle; parts: number[] }) {
  const [a, b, c] = triangle
  const outline = [...side(surface, a, b), ...side(surface, b, c).slice(1), ...side(surface, c, a).slice(1)]
  const corners: [Point, Point, Point][] = [
    [a, b, c],
    [b, c, a],
    [c, a, b],
  ]
  return (
    <g>
      <Backdrop surface={surface} />
      <path className="angle-sum__triangle" d={pathOf(outline, true)} />
      {corners.map(([p, q, r], i) => {
        const mark = angleMark(surface, p, q, r, 0.12, 0.27)
        const label = svgPoint(mark.label)
        return (
          <g key={i}>
            <path className="angle-sum__mark" d={pathOf(mark.arc)} />
            <text className="angle-sum__angle" x={label.x} y={label.y} textAnchor="middle" dominantBaseline="central">
              {parts[i]}°
            </text>
          </g>
        )
      })}
    </g>
  )
}

function Figure({ surfaces }: { surfaces: Surface[] }) {
  const gap = 28
  const width = surfaces.length * SIZE + (surfaces.length - 1) * gap
  const readings = surfaces.map((s) => readTriangle(s, FIGURE[s]))
  const label = `Triangles ${surfaces.map((s) => ON[s]).join(' and ')}: their angles add up to ${readings.map((r) => `${r.total}°`).join(' and ')}.`
  return (
    <svg className="angle-sum__svg" viewBox={frame32(0, 0, width, SIZE + 84)} role="img" aria-label={label}>
      {surfaces.map((s, i) => (
        <g key={s} transform={`translate(${i * (SIZE + gap)} 0)`}>
          <Drawing surface={s} triangle={FIGURE[s]} parts={readings[i].parts} />
          <text className="angle-sum__caption" x={MID} y={SIZE + 34} textAnchor="middle">
            {NAMES[s]}
          </text>
          <text className="angle-sum__caption-sum" x={MID} y={SIZE + 72} textAnchor="middle">
            {readings[i].parts.join(' + ')} = {readings[i].total}°
          </text>
        </g>
      ))}
    </svg>
  )
}

function Interactive({ surfaces, onInteract }: { surfaces: Surface[]; onInteract?: () => void }) {
  const [surface, setSurface] = useState<Surface>(surfaces[0])
  const [triangles, setTriangles] = useState(() => ({ flat: PRESETS.flat[0], hyperbolic: PRESETS.hyperbolic[0], sphere: PRESETS.sphere[0] }))
  const [presets, setPresets] = useState({ flat: 0, hyperbolic: 0, sphere: 0 })
  const [announcement, setAnnouncement] = useState('')
  // The corner the arrow buttons move: the last one touched or picked.
  const [selected, setSelected] = useState(0)
  const interacted = useRef(false)
  const dragging = useRef<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const hintId = useId()

  const triangle = triangles[surface]
  const { parts, total, verdict } = readTriangle(surface, triangle)
  const message = `${NAMES[surface]}: ${parts.map((p, i) => `${CORNERS[i]} ${p}°`).join(', ')}. They add up to ${total}°, ${verdict}.`

  // Announce the sum once the player pauses, not on every step of a drag.
  useEffect(() => {
    if (!interacted.current) return
    const timer = setTimeout(() => setAnnouncement(message), 500)
    return () => clearTimeout(timer)
  }, [message])

  const touched = () => {
    if (interacted.current) return
    interacted.current = true
    onInteract?.()
  }

  const moveCorner = (i: number, to: Point) => {
    const next = tryMove(surface, triangle, i, to)
    if (!next) return
    setTriangles((t) => ({ ...t, [surface]: next }))
    touched()
  }

  const nudge = (d: Point) => moveCorner(selected, { x: triangle[selected].x + d.x, y: triangle[selected].y + d.y })

  const toModel = (e: PointerEvent): Point | null => {
    const box = svgRef.current?.getBoundingClientRect()
    if (!box || box.width === 0) return null
    const x = ((e.clientX - box.left) / box.width) * SIZE
    const y = ((e.clientY - box.top) / box.height) * SIZE
    return { x: (x - MID) / SCALE, y: (y - MID) / SCALE }
  }

  const onKeyDown = (i: number) => (e: KeyboardEvent) => {
    const step = e.shiftKey ? STEP * 3 : STEP
    const delta: Record<string, Point> = {
      ArrowLeft: { x: -step, y: 0 },
      ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step },
      ArrowDown: { x: 0, y: step },
    }
    const d = delta[e.key]
    if (!d) return
    e.preventDefault()
    setSelected(i)
    moveCorner(i, { x: triangle[i].x + d.x, y: triangle[i].y + d.y })
  }

  const newTriangle = () => {
    const next = (presets[surface] + 1) % PRESETS[surface].length
    setPresets((p) => ({ ...p, [surface]: next }))
    setTriangles((t) => ({ ...t, [surface]: PRESETS[surface][next] }))
    touched()
  }

  const choose = (s: Surface) => {
    if (s === surface) return
    setSurface(s)
    touched()
  }

  const centre = {
    x: (triangle[0].x + triangle[1].x + triangle[2].x) / 3,
    y: (triangle[0].y + triangle[1].y + triangle[2].y) / 3,
  }

  return (
    <div className="angle-sum" data-mode="interactive">
      {surfaces.length > 1 && (
        <div className="angle-sum__surfaces" role="group" aria-label="Surface">
          {surfaces.map((s) => (
            <Button
              key={s}
              size="sm"
              variant={s === surface ? 'primary' : 'secondary'}
              aria-pressed={s === surface}
              onClick={() => choose(s)}
            >
              {NAMES[s]} <span className="angle-sum__tab-sum">{readTriangle(s, triangles[s]).total}°</span>
            </Button>
          ))}
        </div>
      )}
      <svg ref={svgRef} className="angle-sum__svg angle-sum__svg--interactive" viewBox={`0 0 ${SIZE} ${SIZE}`} role="group" aria-label={`A triangle ${ON[surface]}`}>
        <Drawing surface={surface} triangle={triangle} parts={parts} />
        {triangle.map((p, i) => {
          const s = svgPoint(p)
          const out = { x: p.x - centre.x, y: p.y - centre.y }
          const len = Math.hypot(out.x, out.y) || 1
          return (
            <g
              key={CORNERS[i]}
              className="angle-sum__handle"
              tabIndex={0}
              role="button"
              aria-roledescription="draggable corner"
              aria-label={`Corner ${CORNERS[i]}, ${parts[i]}°`}
              aria-describedby={hintId}
              onKeyDown={onKeyDown(i)}
              data-selected={i === selected}
              onPointerDown={(e) => {
                dragging.current = i
                setSelected(i)
                e.currentTarget.setPointerCapture?.(e.pointerId)
              }}
              onPointerMove={(e) => {
                if (dragging.current !== i) return
                const m = toModel(e)
                if (m) moveCorner(i, m)
              }}
              onPointerUp={() => (dragging.current = null)}
              onPointerCancel={() => (dragging.current = null)}
            >
              <circle className="angle-sum__hit" cx={s.x} cy={s.y} r={22} />
              <circle className="angle-sum__ring" cx={s.x} cy={s.y} r={14} />
              <circle className="angle-sum__dot" cx={s.x} cy={s.y} r={8} />
              <text
                className="angle-sum__corner"
                x={s.x + (out.x / len) * 24}
                y={s.y + (out.y / len) * 24}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {CORNERS[i]}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="angle-sum__sum">
        {parts.map((p, i) => (
          <span key={i}>
            {i > 0 && ' + '}
            {p}°
          </span>
        ))}{' '}
        = <strong>{total}°</strong>
      </p>
      <p className="angle-sum__verdict" data-surface={surface}>
        {verdict}
      </p>
      <div className="angle-sum__nudge">
        <div className="angle-sum__pick" role="group" aria-label="Corner to move">
          {CORNERS.map((c, i) => (
            <Button key={c} size="sm" variant={i === selected ? 'primary' : 'secondary'} aria-pressed={i === selected} aria-label={`Corner ${c}`} onClick={() => setSelected(i)}>
              {c}
            </Button>
          ))}
        </div>
        <div className="angle-sum__arrows" role="group" aria-label={`Move corner ${CORNERS[selected]}`}>
          <IconButton size="sm" variant="secondary" label="Left" onClick={() => nudge({ x: -STEP, y: 0 })}>
            ←
          </IconButton>
          <IconButton size="sm" variant="secondary" label="Up" onClick={() => nudge({ x: 0, y: -STEP })}>
            ↑
          </IconButton>
          <IconButton size="sm" variant="secondary" label="Down" onClick={() => nudge({ x: 0, y: STEP })}>
            ↓
          </IconButton>
          <IconButton size="sm" variant="secondary" label="Right" onClick={() => nudge({ x: STEP, y: 0 })}>
            →
          </IconButton>
        </div>
      </div>
      <div className="angle-sum__actions">
        <Button size="sm" variant="secondary" onClick={newTriangle}>
          New triangle
        </Button>
        <p id={hintId} className="angle-sum__hint">
          Drag a corner, or pick one and use the arrows.
        </p>
      </div>
      <p className="angle-sum__live" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}

/** Drag a triangle's corners on flat paper, a hyperbolic disc or a sphere, and compare the angle sums. */
export function AngleSum({ params, mode, onInteract }: ExplorableProps) {
  const surfaces = readSurfaces(params)
  if (mode === 'figure') {
    return (
      <div className="angle-sum" data-mode="figure">
        <Figure surfaces={surfaces} />
      </div>
    )
  }
  return <Interactive surfaces={surfaces} onInteract={onInteract} />
}
