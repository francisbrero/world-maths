// The programs of the turing-machine widget, and a runner that records every
// step, so the widget can step forwards and backwards through a finished trace.

export const PROGRAMS = ['add-one', 'copy', 'busy-beaver-2', 'bernoulli-steps'] as const
export type Program = (typeof PROGRAMS)[number]
export type TuringProgram = Exclude<Program, 'bernoulli-steps'>

export const BLANK = '_'

export const DEFAULT_INPUT: Record<TuringProgram, string> = { 'add-one': '1011', copy: '111', 'busy-beaver-2': '' }
export const MAX_ADD_ONE_DIGITS = 8
export const MAX_COPY_ONES = 4
export const HALT = 'halt'

export type Move = 'L' | 'R' | 'N'
export interface Rule {
  write: string
  move: Move
  next: string
}
export interface Machine {
  start: string
  states: string[]
  /** Columns of the rule table, in order. */
  symbols: string[]
  rules: Record<string, Record<string, Rule>>
}

const r = (write: string, move: Move, next: string): Rule => ({ write, move, next })

export const MACHINES: Record<TuringProgram, Machine> = {
  // A walks right to the blank after the number; B turns trailing 1s into 0s and the first 0 (or blank) into 1.
  'add-one': {
    start: 'A',
    states: ['A', 'B'],
    symbols: ['0', '1', BLANK],
    rules: {
      A: { '0': r('0', 'R', 'A'), '1': r('1', 'R', 'A'), [BLANK]: r(BLANK, 'L', 'B') },
      B: { '0': r('1', 'N', HALT), '1': r('0', 'L', 'B'), [BLANK]: r('1', 'N', HALT) },
    },
  },
  // The classic copy machine: blank out the first 1, carry it past the gap to the end of the copy, come back, restore it, repeat.
  copy: {
    start: 'A',
    states: ['A', 'B', 'C', 'D', 'E'],
    symbols: ['1', BLANK],
    rules: {
      A: { '1': r(BLANK, 'R', 'B'), [BLANK]: r(BLANK, 'N', HALT) },
      B: { '1': r('1', 'R', 'B'), [BLANK]: r(BLANK, 'R', 'C') },
      C: { '1': r('1', 'R', 'C'), [BLANK]: r('1', 'L', 'D') },
      D: { '1': r('1', 'L', 'D'), [BLANK]: r(BLANK, 'L', 'E') },
      E: { '1': r('1', 'L', 'E'), [BLANK]: r('1', 'R', 'A') },
    },
  },
  // The 2-state, 2-symbol busy beaver: on a blank tape it halts after 6 steps with four 1s, the most any such machine can write.
  'busy-beaver-2': {
    start: 'A',
    states: ['A', 'B'],
    symbols: [BLANK, '1'],
    rules: {
      A: { [BLANK]: r('1', 'R', 'B'), '1': r('1', 'L', 'B') },
      B: { [BLANK]: r('1', 'L', 'A'), '1': r('1', 'R', HALT) },
    },
  },
}

export interface TapeFrame {
  tape: Record<number, string>
  head: number
  state: string
  /** The rule that fires next, as "state:symbol"; none once halted. */
  next?: string
  /** What the step that led here did, in words. */
  did?: string
}

export const MAX_STEPS = 500

function moveWord(move: Move): string {
  return move === 'R' ? 'move right' : move === 'L' ? 'move left' : 'stay'
}

export function symbolName(symbol: string): string {
  return symbol === BLANK ? 'blank' : symbol
}

/** Run a machine from its start state, with the head on the first symbol of the input. */
export function runMachine(machine: Machine, input: string, maxSteps = MAX_STEPS): TapeFrame[] {
  const tape: Record<number, string> = {}
  ;[...input].forEach((symbol, i) => {
    if (symbol !== BLANK) tape[i] = symbol
  })
  let head = 0
  let state = machine.start
  const read = () => tape[head] ?? BLANK
  const frames: TapeFrame[] = [{ tape: { ...tape }, head, state, next: `${state}:${read()}` }]
  for (let step = 0; step < maxSteps && state !== HALT; step++) {
    const symbol = read()
    const rule = machine.rules[state]?.[symbol]
    if (!rule) throw new Error(`no rule for state ${state} reading ${symbolName(symbol)}`)
    if (rule.write === BLANK) delete tape[head]
    else tape[head] = rule.write
    head += rule.move === 'R' ? 1 : rule.move === 'L' ? -1 : 0
    const did = `In state ${state} reading ${symbolName(symbol)}: write ${symbolName(rule.write)}, ${moveWord(rule.move)}, ${rule.next === HALT ? 'halt' : `go to ${rule.next}`}.`
    state = rule.next
    frames.push({ tape: { ...tape }, head, state, next: state === HALT ? undefined : `${state}:${read()}`, did })
  }
  if (state !== HALT) throw new Error(`did not halt in ${maxSteps} steps`)
  return frames
}

/** The tape between its first and last non-blank cells, blanks as "_". */
export function tapeText(tape: Record<number, string>): string {
  const positions = Object.keys(tape).map(Number)
  if (positions.length === 0) return ''
  const lo = Math.min(...positions)
  const hi = Math.max(...positions)
  let text = ''
  for (let p = lo; p <= hi; p++) text += tape[p] ?? BLANK
  return text
}

export function countOnes(tape: Record<number, string>): number {
  return Object.values(tape).filter((s) => s === '1').length
}

// --- Bernoulli numbers, one operation at a time ---------------------------
// The store holds A (a coefficient), Σ (a running sum) and B2, B4, ... B2N.
// For each m it uses the recurrence
//   0 = -1/2 · (2m-1)/(2m+1) + Σ_{k=1}^{m-1} C(2m, 2k-1)/(2k) · B_2k + B_2m,
// so B_2m = -(A0 + A1·B2 + A3·B4 + ...), each product one operation.

export interface Fraction {
  num: number
  den: number
}

function gcd(a: number, b: number): number {
  a = Math.abs(a)
  b = Math.abs(b)
  while (b) [a, b] = [b, a % b]
  return a
}

export function frac(num: number, den = 1): Fraction {
  if (den === 0) throw new Error('zero denominator')
  const sign = den < 0 ? -1 : 1
  const g = gcd(num, den) || 1
  return { num: (sign * num) / g, den: (sign * den) / g }
}

export const addF = (a: Fraction, b: Fraction) => frac(a.num * b.den + b.num * a.den, a.den * b.den)
export const mulF = (a: Fraction, b: Fraction) => frac(a.num * b.num, a.den * b.den)
export const negF = (a: Fraction) => frac(-a.num, a.den)

export function formatF(a: Fraction): string {
  const sign = a.num < 0 ? '−' : ''
  return a.den === 1 ? `${sign}${Math.abs(a.num)}` : `${sign}${Math.abs(a.num)}/${a.den}`
}

const SUB = '₀₁₂₃₄₅₆₇₈₉'
export const sub = (n: number) => [...String(n)].map((d) => SUB[Number(d)]).join('')

/** The kinds of operation, as listed in the widget's program; each frame says which one ran. */
export const BERNOULLI_OPS = [
  'A = −½ · (2m − 1)/(2m + 1)',
  'Σ = A',
  'A = 2m(2m − 1)…(2m − 2k + 2) / (2·3…2k)',
  'Σ = Σ + A · B₂ₖ',
  'B₂ₘ = −Σ',
] as const

export interface StoreFrame {
  /** Values of A, Σ, B2, B4, ... (null: not yet written). */
  store: (Fraction | null)[]
  /** Index of the cell written by the last operation (0 before the first). */
  head: number
  /** Which operation ran (index into BERNOULLI_OPS), and the loop counters. */
  op?: number
  m?: number
  k?: number
  did?: string
}

export const MAX_BERNOULLI = 10

/** Every operation computing B2, B4, ... up to B(upTo), upTo even. */
export function runBernoulli(upTo: number): StoreFrame[] {
  const count = upTo / 2
  const store: (Fraction | null)[] = Array(2 + count).fill(null)
  const frames: StoreFrame[] = [{ store: [...store], head: 0 }]
  const push = (cell: number, value: Fraction, op: number, m: number, k: number | undefined, did: string) => {
    store[cell] = value
    frames.push({ store: [...store], head: cell, op, m, k, did })
  }
  for (let m = 1; m <= count; m++) {
    const a0 = mulF(frac(-1, 2), frac(2 * m - 1, 2 * m + 1))
    push(0, a0, 0, m, undefined, `A = −½ · ${2 * m - 1}/${2 * m + 1} = ${formatF(a0)}`)
    let sum = a0
    push(1, sum, 1, m, undefined, `Σ = A = ${formatF(sum)}`)
    for (let k = 1; k < m; k++) {
      const top: number[] = []
      for (let j = 0; j <= 2 * k - 2; j++) top.push(2 * m - j)
      const bottom: number[] = []
      for (let j = 2; j <= 2 * k; j++) bottom.push(j)
      const a = frac(
        top.reduce((p, x) => p * x, 1),
        bottom.reduce((p, x) => p * x, 1),
      )
      const bottomText = bottom.length === 1 ? String(bottom[0]) : `(${bottom.join('·')})`
      push(0, a, 2, m, k, `A = ${top.join('·')} / ${bottomText} = ${formatF(a)}`)
      const bk = store[1 + k] as Fraction
      sum = addF(sum, mulF(a, bk))
      push(1, sum, 3, m, k, `Σ = Σ + A · B${sub(2 * k)} = Σ + ${formatF(a)} · ${formatF(bk)} = ${formatF(sum)}`)
    }
    const b = negF(sum)
    push(1 + m, b, 4, m, undefined, `B${sub(2 * m)} = −Σ = ${formatF(b)}`)
  }
  return frames
}
