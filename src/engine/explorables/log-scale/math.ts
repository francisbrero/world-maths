// Logarithmic rulers: a number v sits at a distance proportional to log10(v) from the 1,
// so putting two lengths end to end multiplies the numbers.

/** Every number with two significant figures from 1 to max (1, 1.1, …, 9.9, 10, 11, …), plus max itself. */
export function rulerValues(max: number): number[] {
  const values: number[] = []
  for (let d = 0; 10 ** d <= max; d++) {
    for (let m = 10; m <= 99; m++) {
      const v = Number(((m / 10) * 10 ** d).toPrecision(12))
      if (v > max) break
      values.push(v)
    }
  }
  if (values.at(-1) !== max) values.push(max)
  return values
}

/** a × b without floating-point dust (1.1 × 1.1 is 1.21, not 1.2100000000000002). */
export function multiply(a: number, b: number): number {
  return Number((a * b).toPrecision(12))
}

/** The index of the value nearest to v on a log scale. */
export function nearestIndex(values: number[], v: number): number {
  const target = Math.log10(Math.max(v, Number.MIN_VALUE))
  let best = 0
  for (let i = 1; i < values.length; i++) {
    if (Math.abs(Math.log10(values[i]) - target) < Math.abs(Math.log10(values[best]) - target)) best = i
  }
  return best
}

export interface Tick {
  value: number
  /** decade: 1, 10, 100…; major: 2–9 times a power of ten; minor: the halves between. */
  size: 'decade' | 'major' | 'minor'
}

/** Tick marks on a ruler from 1 to max; halves only when withMinor. */
export function rulerTicks(max: number, withMinor: boolean): Tick[] {
  const ticks: Tick[] = []
  for (let d = 0; 10 ** d <= max; d++) {
    for (let i = 1; i <= 9; i++) {
      const v = Number((i * 10 ** d).toPrecision(12))
      if (v > max) break
      ticks.push({ value: v, size: i === 1 ? 'decade' : 'major' })
      const half = Number(((i + 0.5) * 10 ** d).toPrecision(12))
      if (withMinor && half < max) ticks.push({ value: half, size: 'minor' })
    }
  }
  if (!ticks.some((t) => t.value === max)) ticks.push({ value: max, size: 'major' })
  return ticks
}

/** Up to 2 decimals, trailing zeros dropped. Two-figure values from 1 to 10 and their products never need more. */
export function formatValue(v: number): string {
  return String(Math.round(v * 100) / 100)
}

/** "=" when formatValue shows v exactly, "≈" when it rounds (a max like 2.25 squared is 5.0625). */
export function equalsSign(v: number): '=' | '≈' {
  return Math.abs(v - Math.round(v * 100) / 100) < 1e-9 ? '=' : '≈'
}

function mantissaRank(v: number): number {
  const m = Number((v / 10 ** Math.floor(Math.log10(v) + 1e-9)).toPrecision(6))
  const order = [1, 5, 2, 3, 4, 6, 7, 8, 9]
  const i = order.indexOf(m)
  return i === -1 ? order.length : i
}

/**
 * The tick values to label, so no two labels overlap: powers of ten first, then the last tick,
 * then 5, 2, 3, 4, 6, 7, 8, 9 times a power of ten while they fit.
 */
export function pickLabels(
  values: number[],
  position: (v: number) => number,
  fontSize: number,
  /** The ruler's end: a label that would cross it is drawn ending there instead. */
  end = Infinity,
): number[] {
  const width = (v: number) => formatValue(v).length * fontSize * 0.6
  const center = (v: number) => Math.min(position(v), end - width(v) / 2)
  const last = values.at(-1)
  const order = [...values].sort((p, q) => {
    const rank = (v: number) => (v === last && mantissaRank(v) !== 0 ? 0.5 : mantissaRank(v))
    return rank(p) - rank(q) || p - q
  })
  const chosen: number[] = []
  for (const v of order) {
    const fits = chosen.every((c) => Math.abs(center(c) - center(v)) >= (width(c) + width(v)) / 2 + fontSize * 0.3)
    if (fits) chosen.push(v)
  }
  return chosen.sort((p, q) => p - q)
}
