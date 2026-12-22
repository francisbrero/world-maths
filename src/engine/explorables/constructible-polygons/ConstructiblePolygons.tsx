import { useEffect, useId, useRef, useState } from 'react'
import { Button, Chip, IconButton } from '../../ui'
import type { ExplorableProps } from '../types'
import { constructibleUpTo, explain, isConstructible, polygonPoints } from './maths'
import { figureSides, readParams } from './params'
import './ConstructiblePolygons.css'

const fmt = (n: number) => n.toFixed(1)

/** A viewBox around the given box, grown to 3:2 about its centre, so the figure fills a 3:2 frame exactly (no letterbox shifts a tap question's hotspots). */
function frame32(x: number, y: number, w: number, h: number): string {
  const [W, H] = w / h > 1.5 ? [w, w / 1.5] : [h * 1.5, h]
  return `${fmt(x - (W - w) / 2)} ${fmt(y - (H - h) / 2)} ${fmt(W)} ${fmt(H)}`
}

/**
 * A regular n-gon in its compass circle. One that can be built is drawn solid,
 * with a compass mark at each corner (each side stepped off from the corner
 * before); one that can't is dashed. With verdict false, every polygon is drawn
 * alike: solid, with no compass marks.
 */
function Polygon({ n, cx, cy, r, big, verdict = true }: { n: number; cx: number; cy: number; r: number; big: boolean; verdict?: boolean }) {
  const ok = isConstructible(n)
  const points = polygonPoints(n, cx, cy, r)
  const side = 2 * r * Math.sin(Math.PI / n)
  const marks =
    verdict && ok && n <= 40
      ? points.map((p, k) => {
          // A short arc of the circle about the previous corner, through this one.
          const prev = points[(k + n - 1) % n]
          const t = Math.atan2(p.y - prev.y, p.x - prev.x)
          const spread = Math.min(0.5, 14 / side)
          const a = { x: prev.x + side * Math.cos(t - spread), y: prev.y + side * Math.sin(t - spread) }
          const b = { x: prev.x + side * Math.cos(t + spread), y: prev.y + side * Math.sin(t + spread) }
          return `M${fmt(a.x)} ${fmt(a.y)} A${fmt(side)} ${fmt(side)} 0 0 1 ${fmt(b.x)} ${fmt(b.y)}`
        })
      : []
  return (
    <g className="constructible__polygon" data-constructible={verdict ? ok : undefined}>
      <circle className="constructible__circle" cx={cx} cy={cy} r={r} />
      <circle className="constructible__centre" cx={cx} cy={cy} r={2.5} />
      <polygon className="constructible__shape" points={points.map((p) => `${fmt(p.x)},${fmt(p.y)}`).join(' ')} />
      {marks.map((d, k) => (
        <path key={k} className="constructible__compass" d={d} />
      ))}
      {n <= 48 && points.map((p, k) => <circle key={k} className="constructible__corner" cx={p.x} cy={p.y} r={big ? 3.5 : 3} />)}
      <text className="constructible__n" x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={big ? 44 : 40}>
        {n}
      </text>
    </g>
  )
}

/** The still drawing. Without the verdict the polygons stay where they are, so a tap question's hotspots don't move. */
function Figure({ sides, verdict }: { sides: number[]; verdict: boolean }) {
  const cell = 210
  const can = sides.filter(isConstructible)
  const cannot = sides.filter((n) => !isConstructible(n))
  const list = (ns: number[]) => (ns.length > 1 ? `${ns.slice(0, -1).join(', ')} and ${ns[ns.length - 1]}` : String(ns[0]))
  const parts = [can.length ? `${list(can)} can be built with ruler and compass` : '', cannot.length ? `${list(cannot)} cannot` : '']
  const label = verdict
    ? `Regular polygons with ${list(sides)} sides: ${parts.filter(Boolean).join(', ')}.`
    : `Regular polygons with ${list(sides)} sides.`
  return (
    <svg className="constructible__svg" viewBox={frame32(0, 0, sides.length * cell, 250)} role="img" aria-label={label}>
      {sides.map((n, i) => (
        <g key={n}>
          <Polygon n={n} cx={i * cell + cell / 2} cy={105} r={86} big={false} verdict={verdict} />
          {verdict && (
            <text className="constructible__caption" x={i * cell + cell / 2} y={228} textAnchor="middle" data-constructible={isConstructible(n)}>
              {isConstructible(n) ? '✓ constructible' : '✗ not constructible'}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}

function Interactive({ maxN, highlight, onInteract }: { maxN: number; highlight: number[]; onInteract?: () => void }) {
  const [n, setN] = useState(3)
  const [announcement, setAnnouncement] = useState('')
  const interacted = useRef(false)
  const sliderId = useId()
  const { constructible, factors, reasons } = explain(n)
  const verdict = constructible ? 'can be built with ruler and compass' : 'cannot be built with ruler and compass'
  const found = constructibleUpTo(n)
  const shown = found.length > 14 ? ['…', ...found.slice(-13)] : found

  useEffect(() => {
    if (!interacted.current) return
    const timer = setTimeout(() => setAnnouncement(`${n} sides: ${verdict}. ${factors}.`), 400)
    return () => clearTimeout(timer)
  }, [n, verdict, factors])

  const go = (next: number) => {
    const clamped = Math.max(3, Math.min(maxN, next))
    if (clamped === n) return
    setN(clamped)
    if (!interacted.current) {
      interacted.current = true
      onInteract?.()
    }
  }

  return (
    <div className="constructible" data-mode="interactive">
      <svg className="constructible__svg constructible__svg--interactive" viewBox="0 0 260 260" role="img" aria-label={`A regular polygon with ${n} sides: it ${verdict}.`}>
        <Polygon n={n} cx={130} cy={130} r={110} big />
      </svg>
      <div className="constructible__controls">
        <IconButton label="One side fewer" variant="secondary" onClick={() => go(n - 1)} disabled={n <= 3}>
          −
        </IconButton>
        <label className="constructible__slider" htmlFor={sliderId}>
          <span className="constructible__slider-label">Sides</span>
          <input
            id={sliderId}
            type="range"
            min={3}
            max={maxN}
            step={1}
            value={n}
            aria-valuetext={`${n} sides`}
            onChange={(e) => go(Number(e.target.value))}
          />
        </label>
        <IconButton label="One side more" variant="secondary" onClick={() => go(n + 1)} disabled={n >= maxN}>
          +
        </IconButton>
      </div>
      {highlight.length > 0 && (
        <div className="constructible__picks" role="group" aria-label="Jump to">
          {highlight.map((h) => (
            <Button key={h} size="sm" variant="secondary" aria-pressed={h === n} aria-label={`${h} sides`} onClick={() => go(h)}>
              {h}
            </Button>
          ))}
        </div>
      )}
      <div className="constructible__verdict">
        <p className="constructible__title">
          {n} sides
          <Chip tone={constructible ? 'success' : 'danger'}>{constructible ? 'Constructible' : 'Not constructible'}</Chip>
        </p>
        <p className="constructible__factors">{factors}</p>
        <ul className="constructible__reasons">
          {reasons.map((r) => (
            <li key={r.text} data-ok={r.ok}>
              <span className="constructible__tick" aria-hidden="true">
                {r.ok ? '✓' : '✗'}
              </span>
              {r.text}
            </li>
          ))}
        </ul>
      </div>
      <p className="constructible__found">
        <span className="constructible__found-label">Constructible up to {n}:</span> {shown.join(', ')}
      </p>
      <p className="constructible__rule">
        A regular polygon can be built with ruler and compass exactly when its number of sides is a power of 2 times
        different Fermat primes: primes of the form 2<sup>2<sup>k</sup></sup> + 1. Only five are known: 3, 5, 17, 257
        and 65537.
      </p>
      <p className="constructible__live" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}

/** Pick n and see whether a regular n-gon can be built with ruler and compass, and why. */
export function ConstructiblePolygons({ params, mode, onInteract }: ExplorableProps) {
  const { maxN, highlight, showVerdict } = readParams(params)
  if (mode === 'figure') {
    return (
      <div className="constructible" data-mode="figure">
        <Figure sides={figureSides(maxN, highlight)} verdict={showVerdict} />
      </div>
    )
  }
  return <Interactive maxN={maxN} highlight={highlight} onInteract={onInteract} />
}
