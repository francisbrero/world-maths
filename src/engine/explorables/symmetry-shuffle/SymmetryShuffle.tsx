import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Button } from '../../ui'
import type { ExplorableProps } from '../types'
import { compose, find, makeGroup, sup, type Element, type Group } from './group'
import { readParams } from './params'
import './SymmetryShuffle.css'

const SIZE = 300
const MID = SIZE / 2
const RADIUS = 104
const fmt = (n: number) => n.toFixed(1)

/** A viewBox around the given box, grown to 3:2 about its centre, so the figure fills a 3:2 frame exactly (no letterbox shifts a tap question's hotspots). */
function frame32(x: number, y: number, w: number, h: number): string {
  const [W, H] = w / h > 1.5 ? [w, w / 1.5] : [h * 1.5, h]
  return `${fmt(x - (W - w) / 2)} ${fmt(y - (H - h) / 2)} ${fmt(W)} ${fmt(H)}`
}
const at = (p: { x: number; y: number }, r = RADIUS, c = MID) => ({ x: c + p.x * r, y: c + p.y * r })

/** The fixed outline: the polygon itself, or the circle the roots sit on with the real and imaginary axes. */
function Outline({ group }: { group: Group }) {
  if (group.shape === 'roots-of-unity') {
    return (
      <g>
        <line className="symmetry__axis" x1={MID - RADIUS - 22} x2={MID + RADIUS + 22} y1={MID} y2={MID} />
        <line className="symmetry__axis" x1={MID} x2={MID} y1={MID - RADIUS - 22} y2={MID + RADIUS + 22} />
        <circle className="symmetry__shape" cx={MID} cy={MID} r={RADIUS} />
        {group.positions.map((p, i) => {
          const s = at(p)
          return <circle key={i} className="symmetry__seat" cx={s.x} cy={s.y} r={4} />
        })}
        <text className="symmetry__equation" x={14} y={28}>
          x{sup(group.n)} = 1
        </text>
      </g>
    )
  }
  return (
    <polygon
      className="symmetry__shape"
      points={group.positions
        .map((p) => at(p))
        .map((s) => `${fmt(s.x)},${fmt(s.y)}`)
        .join(' ')}
    />
  )
}

/** The tokens, each at the position the arrangement sends it to. They glide there when it changes. */
function Tokens({ group, perm }: { group: Group; perm: number[] }) {
  return (
    <g>
      {group.tokens.map((label, t) => {
        const s = at(group.positions[perm[t]])
        // The roots' tokens sit on the circle; a polygon's sit on its corners.
        return (
          <g key={label} className="symmetry__token" data-first={t === (group.shape === 'roots-of-unity' ? 1 : 0)} style={{ transform: `translate(${fmt(s.x)}px, ${fmt(s.y)}px)` }}>
            <circle r={18} />
            <text textAnchor="middle" dominantBaseline="central">
              {label}
            </text>
          </g>
        )
      })}
    </g>
  )
}

/** A small picture of one arrangement, for the list of those found. */
function Thumb({ group, element }: { group: Group; element: Element }) {
  if (group.shape === 'roots-of-unity') {
    return (
      <span className="symmetry__thumb-text" aria-hidden="true">
        ζ → ζ{element.value === 1 ? '' : sup(element.value)}
      </span>
    )
  }
  const r = 19
  return (
    <svg className="symmetry__thumb" viewBox="0 0 60 60" aria-hidden="true">
      <polygon
        className="symmetry__thumb-shape"
        points={group.positions
          .map((p) => at(p, r, 30))
          .map((s) => `${fmt(s.x)},${fmt(s.y)}`)
          .join(' ')}
      />
      {group.tokens.map((label, t) => {
        const s = at(group.positions[element.perm[t]], r + 3, 30)
        return (
          <text key={label} x={s.x} y={s.y} textAnchor="middle" dominantBaseline="central" data-first={t === 0}>
            {label}
          </text>
        )
      })}
    </svg>
  )
}

function Figure({ group }: { group: Group }) {
  const markerId = useId()
  const arrows: string[] = []
  let label: string
  if (group.shape === 'roots-of-unity') {
    // Arrows for the first move that isn't the mirror image (or the mirror itself when it is the only one).
    const move = group.moves.find((m) => m.element.value !== group.n - 1) ?? group.moves[0]
    const k = move.element.value
    for (let j = 1; j < group.n; j += 1) {
      const to = (j * k) % group.n
      if (to === j) continue
      const a = at(group.positions[j])
      const b = at(group.positions[to])
      const c = { x: MID + ((a.x + b.x) / 2 - MID) * 0.35, y: MID + ((a.y + b.y) / 2 - MID) * 0.35 }
      // Start and end just outside the tokens.
      const trim = (p: { x: number; y: number }) => {
        const d = Math.hypot(c.x - p.x, c.y - p.y)
        return { x: p.x + ((c.x - p.x) / d) * 24, y: p.y + ((c.y - p.y) / d) * 24 }
      }
      const [s, e] = [trim(a), trim(b)]
      arrows.push(`M${fmt(s.x)} ${fmt(s.y)} Q${fmt(c.x)} ${fmt(c.y)} ${fmt(e.x)} ${fmt(e.y)}`)
    }
    label = `The ${group.n} roots of x to the power ${group.n} equals 1 on a circle, with arrows for ${move.element.name}.`
  } else {
    // Every mirror line, and a turn arrow over the top right.
    for (const e of group.elements.filter((el) => el.kind === 'flip')) {
      const t = (e.value * Math.PI) / 180
      const [dx, dy] = [Math.sin(t) * (RADIUS + 26), -Math.cos(t) * (RADIUS + 26)]
      arrows.push(`M${fmt(MID - dx)} ${fmt(MID - dy)} L${fmt(MID + dx)} ${fmt(MID + dy)}`)
    }
    const step = 360 / group.n
    label = `A ${group.shape} with corners numbered ${group.tokens.join(', ')}, its ${group.n} mirror lines and its turn of ${step}°: ${group.elements.length} symmetries in all.`
  }
  const turnArc = () => {
    const r = RADIUS + 34
    // Exactly one turn's worth of arc, centred over the top right.
    const step = 360 / group.n
    const from = ((30 - step / 2) * Math.PI) / 180
    const to = ((30 + step / 2) * Math.PI) / 180
    const p = (t: number) => ({ x: MID + r * Math.sin(t), y: MID - r * Math.cos(t) })
    const [s, e] = [p(from), p(to)]
    return `M${fmt(s.x)} ${fmt(s.y)} A${r} ${r} 0 0 1 ${fmt(e.x)} ${fmt(e.y)}`
  }
  return (
    <div className="symmetry" data-mode="figure">
      <svg className="symmetry__svg" viewBox={frame32(-20, -20, SIZE + 40, SIZE + 40)} role="img" aria-label={label}>
        <defs>
          <marker id={markerId} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className="symmetry__arrowhead" />
          </marker>
        </defs>
        <Outline group={group} />
        {group.shape === 'roots-of-unity' ? (
          arrows.map((d, i) => <path key={i} className="symmetry__arrow" d={d} markerEnd={`url(#${markerId})`} />)
        ) : (
          <>
            {arrows.map((d, i) => (
              <path key={i} className="symmetry__mirror" d={d} />
            ))}
            <path className="symmetry__arrow" d={turnArc()} markerEnd={`url(#${markerId})`} />
            <text className="symmetry__turn-label" x={MID + 163 * Math.sin(Math.PI / 6)} y={MID - 163 * Math.cos(Math.PI / 6)} textAnchor="start">
              {360 / group.n}°
            </text>
          </>
        )}
        <Tokens group={group} perm={group.identity.perm} />
      </svg>
    </div>
  )
}

/** The interactive drawing's viewBox: the roots need their axes and equation; a polygon is cropped to its tokens. */
function viewBoxOf(group: Group): string {
  if (group.shape === 'roots-of-unity') return `-20 -20 ${SIZE + 40} ${SIZE + 40}`
  const pts = group.positions.map((p) => at(p))
  const pad = 26
  const [x0, x1] = [Math.min(...pts.map((p) => p.x)) - pad, Math.max(...pts.map((p) => p.x)) + pad]
  const [y0, y1] = [Math.min(...pts.map((p) => p.y)) - pad, Math.max(...pts.map((p) => p.y)) + pad]
  return `${fmt(x0)} ${fmt(y0)} ${fmt(x1 - x0)} ${fmt(y1 - y0)}`
}

function Interactive({ group, onInteract }: { group: Group; onInteract?: () => void }) {
  const [perm, setPerm] = useState(group.identity.perm)
  const [count, setCount] = useState(0)
  const [found, setFound] = useState<string[]>([group.identity.key])
  const [announcement, setAnnouncement] = useState('')
  const interacted = useRef(false)
  const current = find(group, perm)
  const total = group.elements.length
  const done = found.length === total
  const status = count === 0 ? 'Pick a move.' : `After ${count} move${count === 1 ? '' : 's'}: the same as ${current.name}.`

  useEffect(() => {
    if (!interacted.current) return
    const timer = setTimeout(() => setAnnouncement(`${status} ${found.length} of ${total} found.`), 300)
    return () => clearTimeout(timer)
  }, [status, found.length, total])

  const touched = () => {
    if (interacted.current) return
    interacted.current = true
    onInteract?.()
  }

  const apply = (move: Element) => {
    const next = compose(move.perm, perm)
    const key = next.join(',')
    setPerm(next)
    setCount((c) => c + 1)
    setFound((f) => (f.includes(key) ? f : [...f, key]))
    touched()
  }

  const reset = () => {
    setPerm(group.identity.perm)
    setCount(0)
    touched()
  }

  return (
    <div className="symmetry" data-mode="interactive">
      <svg className="symmetry__svg symmetry__svg--interactive" viewBox={viewBoxOf(group)} role="img" aria-label={`${group.shape === 'roots-of-unity' ? 'The roots' : `The ${group.shape}'s corners`}, after ${current.name}`}>
        <Outline group={group} />
        <Tokens group={group} perm={perm} />
      </svg>
      <div className="symmetry__moves" role="group" aria-label="Moves">
        {group.moves.map((m) => (
          <Button key={m.label} variant="secondary" aria-label={m.ariaLabel} onClick={() => apply(m.element)}>
            {m.element.kind === 'turn' && <span aria-hidden="true">⟳</span>}
            {m.element.kind === 'flip' && <span aria-hidden="true">⇋</span>}
            {m.label}
          </Button>
        ))}
        <Button variant="ghost" onClick={reset} disabled={count === 0}>
          Start again
        </Button>
      </div>
      <p className="symmetry__status">{status}</p>
      <div className="symmetry__found-block">
        <p className="symmetry__found-title">
          Arrangements found: <strong>{found.length} of {total}</strong>
        </p>
        <ul className="symmetry__found">
          {group.elements.map((e) => {
            const seen = found.includes(e.key)
            return (
              <li key={e.key} className="symmetry__cell" data-found={seen} data-current={e.key === current.key}>
                {seen ? <Thumb group={group} element={e} /> : <span aria-hidden="true">?</span>}
                <span className="symmetry__sr">{seen ? e.name : 'not found yet'}</span>
              </li>
            )
          })}
        </ul>
        {done && <p className="symmetry__done">All {total} found: combining moves never makes a new one.</p>}
      </div>
      <p className="symmetry__live" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}

/** Turn and flip a shape, or swap the roots of xⁿ = 1, and see the moves close up into a group. */
export function SymmetryShuffle({ params, mode, onInteract }: ExplorableProps) {
  const { shape, n } = readParams(params)
  const group = useMemo(() => makeGroup(shape, n), [shape, n])
  if (mode === 'figure') return <Figure group={group} />
  return <Interactive key={`${shape}-${n}`} group={group} onInteract={onInteract} />
}
