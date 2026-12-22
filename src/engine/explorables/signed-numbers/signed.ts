// Fortunes, debts and zero: the arithmetic of the signed-numbers widget, and the words for it.

export const OPERATIONS = ['add', 'subtract', 'multiply'] as const
export type Operation = (typeof OPERATIONS)[number]

export interface Step {
  start: number
  operation: Operation
  amount: number
}

export interface SignedNumbersParams {
  range: [number, number]
  operations?: Operation[]
  /** Where the line starts: 0 by default, 1 when multiply is the only operation. */
  start?: number
  /** The hop the figure draws. By default it starts right of zero and adds a debt that lands left of it. */
  example?: Step
}

const MINUS = '\u2212'

export function apply(start: number, operation: Operation, amount: number): number {
  switch (operation) {
    case 'add':
      return start + amount
    case 'subtract':
      return start - amount
    case 'multiply':
      // Avoid -0, which would read as "a debt of 0".
      return start * amount + 0
  }
}

/** A number with a true minus sign: "−3". */
export const signed = (n: number) => (n < 0 ? `${MINUS}${-n}` : String(n))

const SYMBOL: Record<Operation, string> = { add: '+', subtract: MINUS, multiply: '×' }

/** "3 − (−2) = 5": a negative second number goes in brackets. */
export function equation({ start, operation, amount }: Step, result = true): string {
  const right = amount < 0 ? `(${signed(amount)})` : signed(amount)
  const left = `${signed(start)} ${SYMBOL[operation]} ${right}`
  return result ? `${left} = ${signed(apply(start, operation, amount))}` : left
}

/** "a fortune of 3", "a debt of 2", "zero". */
export function words(n: number): string {
  if (n === 0) return 'zero'
  return n > 0 ? `a fortune of ${n}` : `a debt of ${-n}`
}

const VERB: Record<Operation, string> = { add: 'plus', subtract: 'minus', multiply: 'times' }

/** "A fortune of 3 minus a debt of 2 makes a fortune of 5." */
export function sentence({ start, operation, amount }: Step): string {
  const text = `${words(start)} ${VERB[operation]} ${words(amount)} makes ${words(apply(start, operation, amount))}.`
  return text[0].toUpperCase() + text.slice(1)
}

/** The figure's default hop: from about half way to the right end, adding a debt that lands about half way to the left end. */
export function defaultExample([min, max]: [number, number]): Step {
  const start = Math.ceil(max / 2)
  const end = Math.floor(min / 2)
  return { start, operation: 'add', amount: end - start }
}

/** Ticks with labels, about ten of them at most: every 1, 2, 5 or 10. */
export function labelStep(min: number, max: number): number {
  const span = max - min
  return span <= 12 ? 1 : span <= 24 ? 2 : span <= 60 ? 5 : 10
}

/** Closest two labels may sit, in SVG units; the marker's label needs a little more room. */
const LABEL_GAP = 16
const MARKER_GAP = 20

/**
 * Which ticks get a label: the ends and zero first, then every `every`, skipping any that would
 * crowd one already placed or the marker's label at the value.
 */
export function tickLabels(min: number, max: number, every: number, unit: number, value: number): number[] {
  const wanted = [min, max, 0, ...Array.from({ length: max - min + 1 }, (_, i) => min + i).filter((t) => t % every === 0)]
  const kept: number[] = []
  for (const tick of wanted) {
    if (kept.includes(tick)) continue
    if (Math.abs(tick - value) * unit < MARKER_GAP) continue
    if (kept.some((other) => Math.abs(tick - other) * unit < LABEL_GAP)) continue
    kept.push(tick)
  }
  return kept.sort((a, b) => a - b)
}
