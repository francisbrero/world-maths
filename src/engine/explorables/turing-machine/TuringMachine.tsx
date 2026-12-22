import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../../ui'
import type { ExplorableProps } from '../types'
import {
  BERNOULLI_OPS,
  BLANK,
  countOnes,
  DEFAULT_INPUT,
  formatF,
  HALT,
  MACHINES,
  MAX_ADD_ONE_DIGITS,
  MAX_COPY_ONES,
  PROGRAMS,
  runBernoulli,
  runMachine,
  sub,
  symbolName,
  tapeText,
  type Fraction,
  type Program,
  type StoreFrame,
  type TapeFrame,
  type TuringProgram,
} from './machines'
import './TuringMachine.css'
import { validate } from './validate'

const WIDTH = 420
const RUN_MS = 450

/** Figure mode draws in a 3:2 box (a story beat's frame), the drawing centred in it, so the svg fills the frame exactly. */
function figureBox(width: number, height: number): string {
  const w = Math.max(width, height * 1.5)
  const h = w / 1.5
  return `${(width - w) / 2} ${(height - h) / 2} ${w} ${h}`
}

function moveArrow(move: 'L' | 'R' | 'N'): string {
  return move === 'R' ? '→' : move === 'L' ? '←' : '·'
}

const shown = (symbol: string) => (symbol === BLANK ? '□' : symbol)

const SUBSCRIPTS = '₀₁₂₃₄₅₆₇₈₉ₖₘ'
const PLAIN = '0123456789km'

/** SVG text with Unicode subscripts drawn as lowered small tspans (the display face has no subscript glyphs). */
function SubText({ text }: { text: string }) {
  const parts: { sub: boolean; s: string }[] = []
  for (const ch of text) {
    const i = SUBSCRIPTS.indexOf(ch)
    const sub = i >= 0
    const c = sub ? PLAIN[i] : ch
    const lastPart = parts[parts.length - 1]
    if (lastPart && lastPart.sub === sub) lastPart.s += c
    else parts.push({ sub, s: c })
  }
  return (
    <>
      {parts.map((p, i) =>
        p.sub ? (
          <tspan key={i} className="turing-machine__sub" dy="0.3em">
            {p.s}
          </tspan>
        ) : (
          <tspan key={i} dy={i > 0 && parts[i - 1].sub ? '-0.3em' : undefined}>
            {p.s}
          </tspan>
        ),
      )}
    </>
  )
}

/** Step a tiny tape machine (or a store of numbers, for the Bernoulli program) through its program. */
export function TuringMachine({ params, mode, onInteract }: ExplorableProps) {
  // Missing or bad params (see validate) fall back to neutral defaults, so the widget never crashes.
  const program: Program = (PROGRAMS as readonly unknown[]).includes(params.program) ? (params.program as Program) : 'add-one'
  const isStore = program === 'bernoulli-steps'
  const [input, setInput] = useState(() =>
    isStore ? '' : validate({ program, input: params.input }) === null && typeof params.input === 'string' ? params.input : DEFAULT_INPUT[program as TuringProgram],
  )
  const [upTo, setUpTo] = useState(() => (isStore && validate({ program, upTo: params.upTo }) === null && typeof params.upTo === 'number' ? params.upTo : 8))
  const frames = useMemo<(TapeFrame | StoreFrame)[]>(
    () => (isStore ? runBernoulli(upTo) : runMachine(MACHINES[program as TuringProgram], program === 'add-one' ? input || '0' : input)),
    [isStore, program, input, upTo],
  )
  const last = frames.length - 1
  const figureStep = validate({ program, step: params.step }) === null && typeof params.step === 'number' ? Math.min(last, params.step) : isStore ? last : Math.floor(last / 2)
  const [index, setIndex] = useState(mode === 'figure' ? figureStep : 0)
  const [running, setRunning] = useState(false)
  const interacted = useRef(false)
  const at = Math.min(index, last)

  function touch() {
    if (interacted.current) return
    interacted.current = true
    onInteract?.()
  }

  // Running stops by itself at the last step.
  const playing = running && at < last
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setIndex((i) => Math.min(i + 1, last)), RUN_MS)
    return () => clearInterval(timer)
  }, [playing, last])

  function restart() {
    setRunning(false)
    setIndex(0)
  }

  const drawing = isStore ? (
    <StoreDrawing frames={frames as StoreFrame[]} at={at} upTo={upTo} interactive={mode === 'interactive'} />
  ) : (
    <TapeDrawing program={program as TuringProgram} frames={frames as TapeFrame[]} at={at} interactive={mode === 'interactive'} />
  )

  // Figure mode is the bare drawing, so a fixed frame can size it (see the CSS).
  if (mode === 'figure') return drawing

  const frame = frames[at]
  let status: string
  if (at === 0) status = isStore ? `Ready to compute B₂ to B${sub(upTo)}. Press Step.` : 'Ready. Press Step to run the first rule.'
  else if (at < last) status = `Step ${at}. ${frame.did}`
  else status = `Step ${at}. ${frame.did} ${resultLine(program, frames)}`

  return (
    <div className="turing-machine" data-mode="interactive">
      {drawing}
      <p className="turing-machine__status" aria-live="polite">
        {status}
      </p>
      <div className="turing-machine__controls">
        <Button
          size="sm"
          variant="secondary"
          disabled={at === 0}
          onClick={() => {
            touch()
            setRunning(false)
            setIndex(at - 1)
          }}
        >
          Back
        </Button>
        <Button
          size="sm"
          disabled={at >= last}
          onClick={() => {
            touch()
            setRunning(false)
            setIndex(at + 1)
          }}
        >
          Step
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={at >= last}
          onClick={() => {
            touch()
            setRunning(!playing)
          }}
        >
          {playing ? 'Pause' : 'Run'}
        </Button>
        <Button size="sm" variant="ghost" disabled={at === 0} onClick={restart}>
          Reset
        </Button>
      </div>
      <div className="turing-machine__input">
        {program === 'add-one' && (
          <label className="turing-machine__field">
            <span>Input (binary)</span>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              spellCheck={false}
              maxLength={MAX_ADD_ONE_DIGITS}
              value={input}
              onChange={(event) => {
                const next = event.target.value.replace(/[^01]/g, '').slice(0, MAX_ADD_ONE_DIGITS)
                touch()
                setInput(next)
                restart()
              }}
            />
          </label>
        )}
        {program === 'copy' && (
          <Stepper
            label="Ones to copy"
            value={input.length}
            text={String(input.length)}
            min={1}
            max={MAX_COPY_ONES}
            step={1}
            onChange={(n) => {
              touch()
              setInput('1'.repeat(n))
              restart()
            }}
          />
        )}
        {program === 'bernoulli-steps' && (
          <Stepper
            label="Compute up to"
            value={upTo}
            text={`B${sub(upTo)}`}
            min={2}
            max={10}
            step={2}
            onChange={(n) => {
              touch()
              setUpTo(n)
              restart()
            }}
          />
        )}
        {program === 'busy-beaver-2' && <p className="turing-machine__note">A busy beaver starts on a blank tape.</p>}
      </div>
    </div>
  )
}

function resultLine(program: Program, frames: (TapeFrame | StoreFrame)[]): string {
  const final = frames[frames.length - 1]
  const steps = frames.length - 1
  if (program === 'bernoulli-steps') {
    const store = (final as StoreFrame).store.slice(2) as Fraction[]
    return `Done in ${steps} operations: ${store.map((b, i) => `B${sub(2 * (i + 1))} = ${formatF(b)}`).join(', ')}.`
  }
  const tape = (final as TapeFrame).tape
  if (program === 'add-one') {
    const before = tapeText((frames[0] as TapeFrame).tape) || '0'
    const after = tapeText(tape)
    return `Halted after ${steps} steps: ${before} + 1 = ${after} in binary (${parseInt(before, 2)} + 1 = ${parseInt(after, 2)}).`
  }
  if (program === 'copy') {
    const n = countOnes((frames[0] as TapeFrame).tape)
    return `Halted after ${steps} steps: the block of ${n} ${n === 1 ? 'one is' : 'ones is'} now two blocks of ${n}.`
  }
  return `Halted after ${steps} steps with ${countOnes(tape)} ones on the tape.`
}

function Stepper(props: { label: string; value: number; text: string; min: number; max: number; step: number; onChange: (n: number) => void }) {
  const { label, value, text, min, max, step, onChange } = props
  return (
    <div className="turing-machine__field" role="group" aria-label={label}>
      <span>{label}</span>
      <span className="turing-machine__stepper">
        <Button size="sm" variant="secondary" aria-label={`Fewer: ${label}`} disabled={value <= min} onClick={() => onChange(value - step)}>
          −
        </Button>
        <output className="turing-machine__stepper-value">{text}</output>
        <Button size="sm" variant="secondary" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(value + step)}>
          +
        </Button>
      </span>
    </div>
  )
}

function TapeDrawing({ program, frames, at, interactive }: { program: TuringProgram; frames: TapeFrame[]; at: number; interactive: boolean }) {
  const machine = MACHINES[program]
  const frame = frames[at]
  // One window for the whole run, so the tape stays put and the head moves.
  let lo = 0
  let hi = 0
  for (const f of frames) {
    for (const p of [f.head, ...Object.keys(f.tape).map(Number)]) {
      lo = Math.min(lo, p)
      hi = Math.max(hi, p)
    }
  }
  lo -= 1
  hi += 1
  while (hi - lo + 1 < 9) {
    lo -= 1
    if (hi - lo + 1 < 9) hi += 1
  }
  const count = hi - lo + 1
  const cell = Math.min(36, Math.floor(380 / count))
  const tapeX = (WIDTH - count * cell) / 2
  const tapeY = 44
  const cellX = (p: number) => tapeX + (p - lo) * cell

  const cols = machine.symbols.length
  const stateCol = 44
  const colW = Math.min(104, Math.floor((WIDTH - stateCol - 8) / cols))
  const tableW = stateCol + cols * colW
  const tableX = (WIDTH - tableW) / 2
  const tableY = tapeY + cell + 24
  const rowH = 32
  const height = tableY + rowH * (machine.states.length + 1) + 4
  const halted = frame.state === HALT

  const label =
    `A tape machine in state ${halted ? 'halt' : frame.state}. Tape: ${tapeText(frame.tape).replaceAll(BLANK, ' ') || 'blank'}. ` +
    `Rule table: ${machine.states
      .map((s) => machine.symbols.map((sym) => { const r = machine.rules[s][sym]; return `${s} reading ${symbolName(sym)}: write ${symbolName(r.write)}, ${r.move}, ${r.next}` }).join('; '))
      .join('; ')}.`

  return (
    <svg className="turing-machine__svg" data-figure={interactive ? undefined : true} viewBox={interactive ? `0 0 ${WIDTH} ${height}` : figureBox(WIDTH, height)} role="img" aria-label={interactive ? `Tape and rule table, step ${at}` : label}>
      <line className="turing-machine__tape-edge" x1={tapeX - 14} x2={tapeX + count * cell + 14} y1={tapeY} y2={tapeY} />
      <line className="turing-machine__tape-edge" x1={tapeX - 14} x2={tapeX + count * cell + 14} y1={tapeY + cell} y2={tapeY + cell} />
      {Array.from({ length: count }, (_, i) => {
        const p = lo + i
        const symbol = frame.tape[p]
        return (
          <g key={p}>
            <rect className="turing-machine__cell" x={cellX(p)} y={tapeY} width={cell} height={cell} />
            {symbol && (
              <text className="turing-machine__symbol" x={cellX(p) + cell / 2} y={tapeY + cell / 2}>
                {symbol}
              </text>
            )}
          </g>
        )
      })}
      <g className="turing-machine__head" style={{ transform: `translate(${cellX(frame.head) + cell / 2}px, 0px)` }} data-halted={halted || undefined}>
        <rect className="turing-machine__head-frame" x={-cell / 2 - 2} y={tapeY - 3} width={cell + 4} height={cell + 6} rx={3} />
        <path className="turing-machine__head-pointer" d={`M -7 ${tapeY - 12} L 7 ${tapeY - 12} L 0 ${tapeY - 4} Z`} />
        <circle className="turing-machine__badge" cx={0} cy={tapeY - 26} r={halted ? 22 : 13} />
        <text className="turing-machine__badge-text" x={0} y={tapeY - 26}>
          {halted ? 'halt' : frame.state}
        </text>
      </g>
      <g className="turing-machine__table">
        <text className="turing-machine__th" x={tableX + stateCol / 2} y={tableY + rowH / 2}>
          state
        </text>
        {machine.symbols.map((sym, c) => (
          <text key={sym} className="turing-machine__th" x={tableX + stateCol + c * colW + colW / 2} y={tableY + rowH / 2}>
            read {shown(sym)}
          </text>
        ))}
        {machine.states.map((s, row) => {
          const y = tableY + rowH * (row + 1)
          return (
            <g key={s}>
              <line className="turing-machine__rule-line" x1={tableX} x2={tableX + tableW} y1={y} y2={y} />
              <text className={s === frame.state ? 'turing-machine__state turing-machine__state--current' : 'turing-machine__state'} x={tableX + stateCol / 2} y={y + rowH / 2}>
                {s}
              </text>
              {machine.symbols.map((sym, c) => {
                const rule = machine.rules[s][sym]
                const next = frame.next === `${s}:${sym}`
                const x = tableX + stateCol + c * colW
                return (
                  <g key={sym} data-next={next || undefined}>
                    {next && <rect className="turing-machine__rule-next" x={x + 3} y={y + 2} width={colW - 6} height={rowH - 4} rx={4} />}
                    <text className={next ? 'turing-machine__rule turing-machine__rule--next' : 'turing-machine__rule'} x={x + colW / 2} y={y + rowH / 2}>
                      {shown(rule.write)} {moveArrow(rule.move)} {rule.next}
                    </text>
                  </g>
                )
              })}
            </g>
          )
        })}
      </g>
    </svg>
  )
}

function FractionText({ value, x, y }: { value: Fraction; x: number; y: number }) {
  const sign = value.num < 0 ? '−' : ''
  if (value.den === 1) {
    return (
      <text className="turing-machine__symbol turing-machine__symbol--store" x={x} y={y}>
        {sign}
        {Math.abs(value.num)}
      </text>
    )
  }
  return (
    <g>
      <text className="turing-machine__frac" x={x} y={y - 10}>
        {sign}
        {Math.abs(value.num)}
      </text>
      <line className="turing-machine__frac-bar" x1={x - 17} x2={x + 17} y1={y} y2={y} />
      <text className="turing-machine__frac" x={x} y={y + 11}>
        {value.den}
      </text>
    </g>
  )
}

function StoreDrawing({ frames, at, upTo, interactive }: { frames: StoreFrame[]; at: number; upTo: number; interactive: boolean }) {
  const frame = frames[at]
  const next = frames[at + 1]
  const labels = ['A', 'Σ', ...Array.from({ length: upTo / 2 }, (_, i) => `B${sub(2 * (i + 1))}`)]
  const count = labels.length
  const cell = Math.min(60, Math.floor(400 / count))
  const cellH = 56
  const tapeX = (WIDTH - count * cell) / 2
  const tapeY = 30
  const listY = tapeY + cellH + 62
  const lineH = 29
  const height = listY + lineH * BERNOULLI_OPS.length + 8
  const m = next?.m ?? frame.m
  const label =
    `A store of numbers: ${labels.map((l, i) => `${l} = ${frame.store[i] ? formatF(frame.store[i]!) : 'empty'}`).join(', ')}. ` +
    `The program: ${BERNOULLI_OPS.join('; ')}.`

  return (
    <svg className="turing-machine__svg" data-figure={interactive ? undefined : true} viewBox={interactive ? `0 0 ${WIDTH} ${height}` : figureBox(WIDTH, height)} role="img" aria-label={interactive ? `Store and program, operation ${at}` : label}>
      {labels.map((l, i) => {
        const x = tapeX + i * cell
        const value = frame.store[i]
        return (
          <g key={l}>
            <rect className={i >= 2 ? 'turing-machine__cell turing-machine__cell--result' : 'turing-machine__cell'} x={x} y={tapeY} width={cell} height={cellH} />
            {value && <FractionText value={value} x={x + cell / 2} y={tapeY + cellH / 2} />}
            <text className="turing-machine__cell-label" x={x + cell / 2} y={tapeY + cellH + 16}>
              <SubText text={l} />
            </text>
          </g>
        )
      })}
      {at > 0 && (
        <g className="turing-machine__head" style={{ transform: `translate(${tapeX + frame.head * cell + cell / 2}px, 0px)` }}>
          <rect className="turing-machine__head-frame" x={-cell / 2 - 2} y={tapeY - 3} width={cell + 4} height={cellH + 6} rx={3} />
          <path className="turing-machine__head-pointer" d={`M -7 ${tapeY - 12} L 7 ${tapeY - 12} L 0 ${tapeY - 4} Z`} />
        </g>
      )}
      <text className="turing-machine__list-title" x={tapeX} y={listY - 14}>
        <SubText text={m ? `Program, for B${sub(2 * m)} (m = ${m}${next?.k ? `, k = ${next.k}` : ''})` : 'Program'} />
      </text>
      {BERNOULLI_OPS.map((op, i) => {
        const y = listY + i * lineH
        const isNext = next?.op === i
        return (
          <g key={op} data-next={isNext || undefined}>
            {isNext && <rect className="turing-machine__rule-next" x={tapeX - 4} y={y} width={count * cell + 8} height={lineH - 2} rx={4} />}
            <text className={isNext ? 'turing-machine__op turing-machine__rule--next' : 'turing-machine__op'} x={tapeX + 4} y={y + lineH / 2 - 1}>
              <SubText text={`${i + 1}. ${op}`} />
            </text>
          </g>
        )
      })}
    </svg>
  )
}
