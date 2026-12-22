// The four series of the series-sum widget: their terms, partial sums and limits.

export const SERIES_KINDS = ['madhava-pi', 'leibniz-pi', 'geometric-half', 'basel'] as const
export type SeriesKind = (typeof SERIES_KINDS)[number]

export interface SeriesDef {
  /** The whole series, written out, as shown on the drawing. */
  formula: string
  /** What the partial sums close in on. */
  limit: number
  /** What limit leaves out: the exact limit minus the double `limit`, so a gap near it is right to the last digit shown. */
  limitLow: number
  limitLabel: string
  /** Decimals in the readout: enough to see the last place the series is known for. */
  decimals: number
  /** Term k, counting from 0. */
  term: (k: number) => number
  /** Term k as written in the series, with its sign: "4", "− 4/3", "+ 4/5". */
  termLabel: (k: number) => string
}

const MINUS = '\u2212'
const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const superscript = (n: number) => [...String(n)].map((digit) => SUPERSCRIPT[Number(digit)]).join('')
const signed = (k: number, negative: boolean, body: string) => (k === 0 ? body : `${negative ? MINUS : '+'} ${body}`)

// π and π²/6 minus their nearest doubles, from 76 known digits.
const PI_LOW = 1.2246467991473532e-16
const BASEL_LOW = 3.0406723503984755e-17

export const SERIES: Record<SeriesKind, SeriesDef> = {
  // π = √12 (1 − 1/(3·3) + 1/(5·3²) − …): the fast arctangent series at 1/√3.
  // 21 terms give 3.14159265359…, Madhava's π to 11 places (MacTutor), so the
  // readout shows 12 decimals: one more than that, so the 11th can be seen.
  'madhava-pi': {
    formula: `π = √12 × (1 ${MINUS} 1/(3·3) + 1/(5·3²) ${MINUS} …)`,
    limit: Math.PI,
    limitLow: PI_LOW,
    limitLabel: 'π',
    decimals: 12,
    term: (k) => (Math.sqrt(12) * (k % 2 === 0 ? 1 : -1)) / ((2 * k + 1) * 3 ** k),
    termLabel: (k) => signed(k, k % 2 === 1, k === 0 ? '√12' : `√12/(${2 * k + 1}·3${k === 1 ? '' : superscript(k)})`),
  },
  // π = 4 − 4/3 + 4/5 − …: the arctangent series at 1.
  'leibniz-pi': {
    formula: `π = 4 ${MINUS} 4/3 + 4/5 ${MINUS} 4/7 + 4/9 ${MINUS} …`,
    limit: Math.PI,
    limitLow: PI_LOW,
    limitLabel: 'π',
    decimals: 10,
    term: (k) => (4 * (k % 2 === 0 ? 1 : -1)) / (2 * k + 1),
    termLabel: (k) => signed(k, k % 2 === 1, k === 0 ? '4' : `4/${2 * k + 1}`),
  },
  'geometric-half': {
    formula: '1 = 1/2 + 1/4 + 1/8 + 1/16 + …',
    limit: 1,
    limitLow: 0,
    limitLabel: '1',
    decimals: 10,
    term: (k) => 1 / 2 ** (k + 1),
    termLabel: (k) => signed(k, false, `1/${(2n ** BigInt(k + 1)).toString()}`),
  },
  'basel': {
    formula: 'π²/6 = 1 + 1/4 + 1/9 + 1/16 + 1/25 + …',
    limit: Math.PI ** 2 / 6,
    limitLow: BASEL_LOW,
    limitLabel: 'π²/6',
    decimals: 10,
    term: (k) => 1 / (k + 1) ** 2,
    termLabel: (k) => signed(k, false, k === 0 ? '1' : `1/${(k + 1) ** 2}`),
  },
}

/** A sum kept as a double plus the rounding error it carries, so thousands of terms lose nothing at ten decimals. */
export interface ExactSum {
  high: number
  low: number
}

/** The partial sums S1 … Sn, with compensated (Neumaier) summation. */
export function exactPartialSums(series: SeriesDef, n: number): ExactSum[] {
  const sums: ExactSum[] = []
  let high = 0
  let low = 0
  for (let k = 0; k < n; k++) {
    const term = series.term(k)
    const next = high + term
    low += Math.abs(high) >= Math.abs(term) ? high - next + term : term - next + high
    high = next
    sums.push({ high, low })
  }
  return sums
}

/** The partial sums S1 … Sn: Sn is the sum of the first n terms. */
export function partialSums(series: SeriesDef, n: number): number[] {
  return exactPartialSums(series, n).map(({ high, low }) => high + low)
}

/** How far a partial sum is from the series' limit. The big parts cancel exactly, so the small ones decide the last digits. */
export function gapToLimit(series: SeriesDef, sum: ExactSum): number {
  return Math.abs(sum.high - series.limit + (sum.low - series.limitLow))
}

/** Ten decimals (or as many as asked), with a true minus sign. */
export function formatDecimal(value: number, decimals = 10): string {
  const text = value.toFixed(decimals)
  return text.startsWith('-') ? MINUS + text.slice(1) : text
}

/** A gap at the precision shown, never rounded down to zero. */
export function formatGap(gap: number, decimals = 10): string {
  return gap < 0.5 * 10 ** -decimals ? `less than ${(10 ** -decimals).toFixed(decimals)}` : gap.toFixed(decimals)
}
