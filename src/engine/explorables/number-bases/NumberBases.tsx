import { useId, useRef, useState, type ReactNode } from 'react'
import { IconButton } from '../../ui'
import { figureViewBox } from '../figureViewBox'
import type { ExplorableProps } from '../types'
import { babylonianGlyphs, egyptianGlyphs, GLYPH_H, type Drawn } from './glyphs'
import {
  digitsIn,
  EGYPTIAN_SIGNS,
  egyptianCounts,
  readParams,
  ROMAN_MAX,
  romanParts,
  SYSTEM_NAMES,
  toRoman,
  type NumberSystem,
} from './maths'
import './NumberBases.css'

const plus = (terms: string[]) => terms.join(' + ')

/** Base-60 digits with their place values: 1,1,1 = 1×3600 + 1×60 + 1. */
function babylonianReading(n: number): string {
  const digits = digitsIn(n, 60)
  const terms = digits
    .map((d, i) => ({ d, value: 60 ** (digits.length - 1 - i) }))
    .filter(({ d }) => d > 0)
    .map(({ d, value }) => (value === 1 ? String(d) : `${d}×${value}`))
  return `${digits.join(',')} = ${plus(terms)}`
}

function egyptianReading(n: number): string {
  const counts = egyptianCounts(n)
  return EGYPTIAN_SIGNS.map((sign, i) => ({ sign, count: counts[i] }))
    .filter(({ count }) => count > 0)
    .reverse()
    .map(({ sign, count }) => `${count} ${count === 1 ? sign.one : sign.many}`)
    .join(', ')
}

function decimalReading(n: number): string {
  const digits = digitsIn(n, 10)
  return plus(
    digits
      .map((d, i) => ({ d, value: 10 ** (digits.length - 1 - i) }))
      .filter(({ d }) => d > 0)
      .map(({ d, value }) => (value === 1 ? String(d) : `${d}×${value}`)),
  )
}

function binaryReading(n: number): string {
  const bits = digitsIn(n, 2)
  return plus(bits.map((b, i) => (b ? String(2 ** (bits.length - 1 - i)) : '')).filter(Boolean))
}

/** What a screen reader hears for each system. */
function spoken(system: NumberSystem, n: number): string {
  switch (system) {
    case 'babylonian':
      return `${digitsIn(n, 60).join(', ')} in base 60`
    case 'egyptian':
      return egyptianReading(n)
    case 'roman':
      return toRoman(n) ?? 'none'
    case 'hindu-arabic':
      return String(n)
    case 'binary':
      return digitsIn(n, 2).join('')
  }
}

/** Binary digits in fours from the right, each with its place (0 for the ones). */
function binaryGroups(n: number): { bit: number; place: number }[][] {
  const bits = digitsIn(n, 2).map((bit, i, all) => ({ bit, place: all.length - 1 - i }))
  const groups: { bit: number; place: number }[][] = []
  for (let end = bits.length; end > 0; end -= 4) groups.unshift(bits.slice(Math.max(0, end - 4), end))
  return groups
}

/** Type or nudge a whole number; see it in the number systems of several eras. */
export function NumberBases({ params, mode, onInteract }: ExplorableProps) {
  const p = readParams(params)
  const [n, setN] = useState(p.start)
  const [text, setText] = useState(String(p.start))
  const [live, setLive] = useState(false)
  const touched = useRef(false)
  const inputId = useId()
  const errorId = useId()

  if (mode === 'figure') return <Figure n={n} systems={p.systems} />

  const touch = () => {
    if (touched.current) return
    touched.current = true
    setLive(true)
    onInteract?.()
  }
  const commit = (value: number) => {
    if (value < 1 || value > p.max || value === n) return
    setN(value)
    setText(String(value))
    touch()
  }
  const typed = Number(text)
  const invalid = !(text !== '' && typed >= 1 && typed <= p.max)

  return (
    <div className="number-bases" data-mode="interactive" data-live={live ? '' : undefined}>
      <div className="number-bases__controls">
        <label className="number-bases__label" htmlFor={inputId}>
          Number
        </label>
        <div className="number-bases__input-row">
          <IconButton label="One less" variant="secondary" size="sm" disabled={n <= 1} onClick={() => commit(n - 1)}>
            −
          </IconButton>
          <input
            id={inputId}
            className="number-bases__input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={text}
            aria-invalid={invalid || undefined}
            aria-describedby={errorId}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 8)
              setText(digits)
              const value = Number(digits)
              if (digits !== '' && value >= 1 && value <= p.max && value !== n) {
                setN(value)
                touch()
              }
            }}
            onBlur={() => setText(String(n))}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault()
                commit(n + (e.key === 'ArrowUp' ? 1 : -1))
              }
            }}
          />
          <IconButton label="One more" variant="secondary" size="sm" disabled={n >= p.max} onClick={() => commit(n + 1)}>
            +
          </IconButton>
        </div>
        <p id={errorId} className="number-bases__hint" data-error={invalid ? '' : undefined}>
          {invalid ? `Pick a whole number from 1 to ${p.max}.` : `Type a number from 1 to ${p.max}, or nudge it.`}
        </p>
      </div>
      <ul className="number-bases__systems">
        {p.systems.map((system) => (
          <li key={system} className="number-bases__system" data-system={system}>
            <span className="number-bases__name">{SYSTEM_NAMES[system]}</span>
            <Rendering system={system} n={n} />
          </li>
        ))}
      </ul>
      <p className="number-bases__sr" aria-live="polite" aria-atomic="true">
        {n}: {p.systems.filter((s) => s !== 'hindu-arabic').map((s) => `${SYSTEM_NAMES[s]} ${spoken(s, n)}`).join('; ')}.
      </p>
    </div>
  )
}

function GlyphSvg({ drawn, label }: { drawn: Drawn; label: string }) {
  return (
    <svg
      className="number-bases__glyphs"
      viewBox={`-1 -1 ${drawn.width + 2} ${GLYPH_H + 2}`}
      style={{ aspectRatio: `${drawn.width + 2} / ${GLYPH_H + 2}` }}
      role="img"
      aria-label={label}
    >
      {drawn.node}
    </svg>
  )
}

function Rendering({ system, n }: { system: NumberSystem; n: number }) {
  let shown: ReactNode
  let reading: string
  switch (system) {
    case 'babylonian':
      shown = <GlyphSvg drawn={babylonianGlyphs(n)} label={`Cuneiform wedges for ${spoken(system, n)}`} />
      reading = babylonianReading(n)
      break
    case 'egyptian':
      shown = <GlyphSvg drawn={egyptianGlyphs(n)} label={`Hieroglyphs: ${egyptianReading(n)}`} />
      reading = egyptianReading(n)
      break
    case 'roman': {
      const roman = toRoman(n)
      shown = roman ? (
        <span className="number-bases__text" aria-label={roman}>
          {romanParts(n).map((part) => (
            <span key={part.value} className="number-bases__place">
              {part.letters}
            </span>
          ))}
        </span>
      ) : (
        <span className="number-bases__text" data-none>
          —
        </span>
      )
      reading = roman ? plus(romanParts(n).map((part) => String(part.value))) : `Past ${ROMAN_MAX}, Roman numerals need extra marks.`
      break
    }
    case 'hindu-arabic': {
      const digits = digitsIn(n, 10)
      shown = (
        <span className="number-bases__text" aria-label={String(n)}>
          {digits.map((d, i) => (
            <span key={`${digits.length - 1 - i}-${d}`} className="number-bases__place">
              {d}
            </span>
          ))}
        </span>
      )
      reading = decimalReading(n)
      break
    }
    case 'binary': {
      const groups = binaryGroups(n)
      shown = (
        <span className="number-bases__text" data-binary aria-label={digitsIn(n, 2).join('')}>
          {groups.map((group, g) => (
            <span key={g} className="number-bases__group">
              {group.map(({ bit, place }) => (
                <span key={`${place}-${bit}`} className="number-bases__place">
                  {bit}
                </span>
              ))}
            </span>
          ))}
        </span>
      )
      reading = binaryReading(n)
      break
    }
  }
  return (
    <>
      <span className="number-bases__shown">{shown}</span>
      <span className="number-bases__reading">{reading}</span>
    </>
  )
}

const FIG_W = 440
const ROW_H = 46
const LABEL_W = 140
const TEXT_SIZE = 22

/** Figure mode: one SVG, so the whole drawing scales to its box. */
function Figure({ n, systems }: { n: number; systems: NumberSystem[] }) {
  const room = FIG_W - LABEL_W - 4
  const rows = systems.map((system, i) => {
    const y = i * ROW_H
    let body: ReactNode
    if (system === 'babylonian' || system === 'egyptian') {
      const drawn = system === 'babylonian' ? babylonianGlyphs(n) : egyptianGlyphs(n)
      const scale = Math.min(1.1, room / Math.max(drawn.width, 1))
      body = (
        <g transform={`translate(${LABEL_W} ${y + (ROW_H - GLYPH_H * scale) / 2}) scale(${scale})`}>{drawn.node}</g>
      )
    } else {
      const text =
        system === 'roman'
          ? (toRoman(n) ?? '—')
          : system === 'binary'
            ? binaryGroups(n)
                .map((g) => g.map(({ bit }) => bit).join(''))
                .join(' ')
            : String(n)
      body = (
        <text className="number-bases__fig-text" x={LABEL_W} y={y + ROW_H / 2 + TEXT_SIZE * 0.35} textLength={text.length * TEXT_SIZE * 0.62 > room ? room : undefined}>
          {text}
        </text>
      )
    }
    return (
      <g key={system}>
        {i > 0 && <line className="number-bases__fig-rule" x1={0} x2={FIG_W} y1={y} y2={y} />}
        <text className="number-bases__fig-name" x={0} y={y + ROW_H / 2 + 5}>
          {SYSTEM_NAMES[system]}
        </text>
        {body}
      </g>
    )
  })
  return (
    <div className="number-bases" data-mode="figure">
      <svg
        className="number-bases__figure"
        viewBox={figureViewBox(-16, -8, FIG_W + 32, systems.length * ROW_H + 16)}
        role="img"
        aria-label={`${n} written ${systems.length} ways: ${systems.map((s) => `${SYSTEM_NAMES[s]} ${spoken(s, n)}`).join('; ')}`}
      >
        {rows}
      </svg>
    </div>
  )
}
