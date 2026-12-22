import { useRef, useState } from 'react'
import { Button, Chip } from '../../ui'
import type { ExplorableProps } from '../types'
import { gap, grouped, MAX_N, MIN_N, nearestZ, nearMisses, pythagoreanTriples, sup, type Try } from './powers'
import './FermatSearch.css'
import { validate } from './validate'

const W = 420
const H = 214
const PIVOT = { x: 210, y: 146 }
const ARM = 128
const PLATE = 136

/** Figure mode draws in a 3:2 box (a story beat's frame), the drawing centred in it, so the svg fills the frame exactly. */
function figureBox(width: number, height: number): string {
  const w = Math.max(width, height * 1.5)
  const h = w / 1.5
  return `${(width - w) / 2} ${(height - h) / 2} ${w} ${h}`
}

/** The interactive start, and the figure's default: a triple, then the classic near miss. */
function startFrom(params: Record<string, unknown>, mode: 'interactive' | 'figure'): Try {
  const maxValue = maxValueFrom(params)
  const s = params.start
  if (s !== undefined && validate({ maxValue, start: s }) === null) {
    const [x, y, z, n] = s as number[]
    return { x, y, z, n }
  }
  if (mode === 'figure' && maxValue >= 9) return { x: 6, y: 8, z: 9, n: 3 }
  return { x: 3, y: 4, z: 5, n: 2 }
}

/** Missing or bad params (see validate) fall back to neutral defaults, so the widget never crashes. */
function maxValueFrom(params: Record<string, unknown>): number {
  return validate({ maxValue: params.maxValue }) === null ? (params.maxValue as number) : 20
}

/** Try x, y, z and n on a balance: xⁿ + yⁿ on one side, zⁿ on the other. */
export function FermatSearch({ params, mode, onInteract }: ExplorableProps) {
  const maxValue = maxValueFrom(params)
  const [t, setT] = useState<Try>(() => startFrom(params, mode))
  const [found, setFound] = useState(-1)
  const interacted = useRef(false)

  function touch() {
    if (interacted.current) return
    interacted.current = true
    onInteract?.()
  }

  function change(next: Partial<Try>) {
    touch()
    setT((prev) => ({ ...prev, ...next }))
    setFound(-1)
  }

  function find() {
    touch()
    const list = t.n === 2 ? pythagoreanTriples(maxValue) : nearMisses(t.n, maxValue).slice(0, 12)
    if (list.length === 0) return
    const i = (found + 1) % list.length
    setFound(i)
    setT(list[i])
  }

  const d = gap(t)
  const lhs = t.x ** t.n + t.y ** t.n
  const rhs = t.z ** t.n
  const equation = `${t.x}${sup(t.n)} + ${t.y}${sup(t.n)} = ${grouped(lhs)}`
  const verdict = d === 0 ? 'equal' : `off by ${grouped(Math.abs(d))}`
  let status = `${equation} and ${t.z}${sup(t.n)} = ${grouped(rhs)}: ${verdict}.`
  if (d === 0) status += t.n === 2 ? ' A Pythagorean triple.' : ''
  // For n > 2 the gap is never 0, so 1 is as close as it gets.
  else if (t.n > 2 && Math.abs(d) === 1) status += ' A near miss: as close as whole numbers get.'

  const drawing = <Balance t={t} figure={mode === 'figure'} />
  // Figure mode is the bare drawing, so a fixed frame can size it (see the CSS).
  if (mode === 'figure') return drawing

  return (
    <div className="fermat-search" data-mode="interactive">
      {drawing}
      <div className="fermat-search__readout">
        <p className="fermat-search__equation">
          <span>{equation}</span>
          <span>
            {t.z}
            {sup(t.n)} = {grouped(rhs)}
          </span>
        </p>
        <Chip tone={d === 0 ? 'success' : 'accent'}>{verdict}</Chip>
      </div>
      <p className="fermat-search__status" aria-live="polite">
        {status}
      </p>
      <div className="fermat-search__powers" role="group" aria-label="Power n">
        {Array.from({ length: MAX_N - MIN_N + 1 }, (_, i) => MIN_N + i).map((n) => (
          <Button key={n} size="sm" variant={n === t.n ? 'primary' : 'secondary'} aria-pressed={n === t.n} onClick={() => change({ n })}>
            n = {n}
          </Button>
        ))}
      </div>
      <div className="fermat-search__sliders">
        {(['x', 'y', 'z'] as const).map((key) => (
          <NumberSlider key={key} name={key} value={t[key]} max={maxValue} onChange={(v) => change({ [key]: v })} />
        ))}
      </div>
      <div className="fermat-search__actions">
        <Button size="sm" variant="secondary" onClick={find}>
          {t.n === 2 ? 'Find a triple' : 'Find a near miss'}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => change({ z: Math.min(maxValue, nearestZ(t.x, t.y, t.n)) })}>
          Closest z
        </Button>
      </div>
    </div>
  )
}

function NumberSlider({ name, value, max, onChange }: { name: string; value: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="fermat-search__slider">
      <span className="fermat-search__slider-name" aria-hidden="true">
        {name}
      </span>
      <Button size="sm" variant="secondary" aria-label={`${name} minus 1`} disabled={value <= 1} onClick={() => onChange(value - 1)}>
        −
      </Button>
      <input type="range" min={1} max={max} step={1} value={value} aria-label={name} onChange={(event) => onChange(Number(event.target.value))} />
      <Button size="sm" variant="secondary" aria-label={`${name} plus 1`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </Button>
      <output className="fermat-search__slider-value">{value}</output>
    </div>
  )
}

/** Block size: squares of area xⁿ (n = 2 or n ≥ 4), cubes of volume x³ (n = 3). */
function linear(v: number, n: number): number {
  return n === 3 ? v : v ** (n / 2)
}

function Block({ x, base, size, n, label }: { x: number; base: number; size: number; n: number; label: string }) {
  const depth = n === 3 ? size * 0.4 : 0
  const top = base - size
  const inside = size >= 36
  return (
    <g className="fermat-search__block">
      {n === 3 && (
        <>
          <path className="fermat-search__face-top" d={`M${x} ${top} l${depth} ${-depth} h${size} l${-depth} ${depth} Z`} />
          <path className="fermat-search__face-side" d={`M${x + size} ${top} l${depth} ${-depth} v${size} l${-depth} ${depth} Z`} />
        </>
      )}
      <rect className="fermat-search__face" x={x} y={top} width={size} height={size} />
      <text className="fermat-search__block-label" x={x + size / 2} y={inside ? top + size / 2 : top - depth - 9}>
        {label}
      </text>
    </g>
  )
}

function Balance({ t, figure }: { t: Try; figure: boolean }) {
  const d = gap(t)
  const lhs = t.x ** t.n + t.y ** t.n
  const rhs = t.z ** t.n
  const rel = Math.abs(d) / Math.max(lhs, rhs)
  // Heavier side down; a near miss still tips a little so it never looks balanced.
  const degrees = d === 0 ? 0 : -Math.sign(d) * Math.min(9, Math.max(1.5, rel * 40))
  const rad = (degrees * Math.PI) / 180
  const left = { x: PIVOT.x - ARM * Math.cos(rad), y: PIVOT.y - ARM * Math.sin(rad) }
  const right = { x: PIVOT.x + ARM * Math.cos(rad), y: PIVOT.y + ARM * Math.sin(rad) }

  const depthFactor = t.n === 3 ? 1.4 : 1
  const [lx, ly, lz] = [linear(t.x, t.n), linear(t.y, t.n), linear(t.z, t.n)]
  const k = Math.min(84 / (depthFactor * Math.max(lx, ly, lz)), (PLATE - 10) / (depthFactor * (lx + ly)))
  const [sx, sy, sz] = [lx * k, ly * k, lz * k]
  const plateTop = -16
  const leftStart = -(depthFactor * (sx + sy) + 6) / 2
  const label = `A balance: ${t.x}${sup(t.n)} + ${t.y}${sup(t.n)} = ${grouped(lhs)} on the left, ${t.z}${sup(t.n)} = ${grouped(rhs)} on the right. ${d === 0 ? 'It balances.' : `The ${d > 0 ? 'left' : 'right'} side is heavier by ${grouped(Math.abs(d))}.`}`

  return (
    <svg className="fermat-search__svg" data-figure={figure || undefined} viewBox={figure ? figureBox(W, H) : `0 0 ${W} ${H}`} role="img" aria-label={figure ? label : `Balance: ${d === 0 ? 'level' : `tips ${d > 0 ? 'left' : 'right'}`}`}>
      <path className="fermat-search__stand" d={`M${PIVOT.x} ${PIVOT.y} L${PIVOT.x - 30} ${H - 14} L${PIVOT.x + 30} ${H - 14} Z`} />
      <line className="fermat-search__ground" x1={PIVOT.x - 70} x2={PIVOT.x + 70} y1={H - 14} y2={H - 14} />
      <g className="fermat-search__beam" style={{ transform: `rotate(${degrees}deg)`, transformOrigin: `${PIVOT.x}px ${PIVOT.y}px` }}>
        <rect className="fermat-search__beam-bar" x={PIVOT.x - ARM - 6} y={PIVOT.y - 3} width={2 * ARM + 12} height={6} rx={3} />
        <line className="fermat-search__needle" data-level={d === 0 || undefined} x1={PIVOT.x} x2={PIVOT.x} y1={PIVOT.y} y2={PIVOT.y - 34} />
      </g>
      <circle className="fermat-search__pivot" cx={PIVOT.x} cy={PIVOT.y} r={5} />
      <g className="fermat-search__pan" style={{ transform: `translate(${left.x}px, ${left.y}px)` }}>
        <line className="fermat-search__post" x1={0} x2={0} y1={0} y2={plateTop} />
        <rect className="fermat-search__plate" x={-PLATE / 2} y={plateTop - 4} width={PLATE} height={4} rx={2} />
        <Block x={leftStart} base={plateTop - 4} size={sx} n={t.n} label={`${t.x}${sup(t.n)}`} />
        <Block x={leftStart + depthFactor * sx + 6} base={plateTop - 4} size={sy} n={t.n} label={`${t.y}${sup(t.n)}`} />
        <text className="fermat-search__total" x={0} y={22}>
          {grouped(lhs)}
        </text>
      </g>
      <g className="fermat-search__pan" style={{ transform: `translate(${right.x}px, ${right.y}px)` }}>
        <line className="fermat-search__post" x1={0} x2={0} y1={0} y2={plateTop} />
        <rect className="fermat-search__plate" x={-PLATE / 2} y={plateTop - 4} width={PLATE} height={4} rx={2} />
        <Block x={-(sz + (t.n === 3 ? 0.4 * sz : 0)) / 2} base={plateTop - 4} size={sz} n={t.n} label={`${t.z}${sup(t.n)}`} />
        <text className="fermat-search__total" x={0} y={22}>
          {grouped(rhs)}
        </text>
      </g>
      <text className="fermat-search__sign" data-level={d === 0 || undefined} x={PIVOT.x} y={PIVOT.y + 36}>
        {d === 0 ? '=' : '≠'}
      </text>
    </svg>
  )
}
