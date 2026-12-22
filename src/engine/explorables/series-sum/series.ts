// The four series of the series-sum widget: their terms, partial sums and limits.

export const SERIES_KINDS = ['madhava-pi', 'leibniz-pi', 'geometric-half', 'basel'] as const
export type SeriesKind = (typeof SERIES_KINDS)[number]

export interface SeriesDef {
  /** The whole series, written out, as shown on the drawing. */
  formula: string
  /** What the partial sums close in on. */
  limit: number
  limitLabel: string
  /** Term k, counting from 0. */
  term: (k: number) => number
  /** Term k as written in the series, with its sign: "4", "− 4/3", "+ 4/5". */
  termLabel: (k: number) => string
}

const MINUS = '\u2212'
const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const superscript = (n: number) => [...String(n)].map((digit) => SUPERSCRIPT[Number(digit)]).join('')
const signed = (k: number, negative: boolean, body: string) => (k === 0 ? body : `${negative ? MINUS : '+'} ${body}`)

export const SERIES: Record<SeriesKind, SeriesDef> = {
  // π = √12 (1 − 1/(3·3) + 1/(5·3²) − …): the fast arctangent series at 1/√3.
  'madhava-pi': {
    formula: `π = √12 × (1 ${MINUS} 1/(3·3) + 1/(5·3²) ${MINUS} …)`,
    limit: Math.PI,
    limitLabel: 'π',
    term: (k) => (Math.sqrt(12) * (k % 2 === 0 ? 1 : -1)) / ((2 * k + 1) * 3 ** k),
    termLabel: (k) => signed(k, k % 2 === 1, k === 0 ? '√12' : `√12/(${2 * k + 1}·3${k === 1 ? '' : superscript(k)})`),
  },
  // π = 4 − 4/3 + 4/5 − …: the arctangent series at 1.
  'leibniz-pi': {
    formula: `π = 4 ${MINUS} 4/3 + 4/5 ${MINUS} 4/7 + 4/9 ${MINUS} …`,
    limit: Math.PI,
    limitLabel: 'π',
    term: (k) => (4 * (k % 2 === 0 ? 1 : -1)) / (2 * k + 1),
    termLabel: (k) => signed(k, k % 2 === 1, k === 0 ? '4' : `4/${2 * k + 1}`),
  },
  'geometric-half': {
    formula: '1 = 1/2 + 1/4 + 1/8 + 1/16 + …',
    limit: 1,
    limitLabel: '1',
    term: (k) => 1 / 2 ** (k + 1),
    termLabel: (k) => signed(k, false, `1/${(2n ** BigInt(k + 1)).toString()}`),
  },
  'basel': {
    formula: 'π²/6 = 1 + 1/4 + 1/9 + 1/16 + 1/25 + …',
    limit: Math.PI ** 2 / 6,
    limitLabel: 'π²/6',
    term: (k) => 1 / (k + 1) ** 2,
    termLabel: (k) => signed(k, false, k === 0 ? '1' : `1/${(k + 1) ** 2}`),
  },
}

/** The partial sums S1 … Sn: Sn is the sum of the first n terms. */
export function partialSums(series: SeriesDef, n: number): number[] {
  const sums: number[] = []
  let total = 0
  for (let k = 0; k < n; k++) {
    total += series.term(k)
    sums.push(total)
  }
  return sums
}

/** Ten decimals, with a true minus sign. */
export function formatDecimal(value: number, decimals = 10): string {
  const text = value.toFixed(decimals)
  return text.startsWith('-') ? MINUS + text.slice(1) : text
}

/** How far a partial sum is from the limit, at the precision shown. */
export function formatGap(sum: number, limit: number, decimals = 10): string {
  const gap = Math.abs(sum - limit)
  return gap < 0.5 * 10 ** -decimals ? `less than ${(10 ** -decimals).toFixed(decimals)}` : gap.toFixed(decimals)
}
