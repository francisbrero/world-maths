// Exact fractions (BigInt, so no sum ever rounds), splits into distinct unit fractions,
// and the circle rule "take away 1/k of the diameter and square the rest".

export interface Frac {
  /** numerator, at least 0 */
  n: bigint
  /** denominator, at least 1 */
  d: bigint
}

const gcd = (a: bigint, b: bigint): bigint => {
  if (a < 0n) a = -a
  if (b < 0n) b = -b
  while (b) [a, b] = [b, a % b]
  return a
}

/** n/d in lowest terms. */
export function frac(n: bigint | number, d: bigint | number): Frac {
  const N = BigInt(n)
  const Dn = BigInt(d)
  const g = gcd(N, Dn) || 1n
  return { n: N / g, d: Dn / g }
}

export const add = (a: Frac, b: Frac) => frac(a.n * b.d + b.n * a.d, a.d * b.d)
export const sub = (a: Frac, b: Frac) => frac(a.n * b.d - b.n * a.d, a.d * b.d)
/** -1, 0 or 1 as a is less than, equal to or more than b. */
export const compare = (a: Frac, b: Frac) => {
  const x = a.n * b.d
  const y = b.n * a.d
  return x < y ? -1 : x > y ? 1 : 0
}
export const isZero = (a: Frac) => a.n === 0n
export const toNumber = (a: Frac) => Number(a.n) / Number(a.d)
export const show = (a: Frac) => `${a.n}/${a.d}`

/** The sum of the unit fractions 1/k for each k. */
export const sumOfUnits = (dens: readonly bigint[]): Frac => dens.reduce((s, k) => add(s, frac(1n, k)), frac(0n, 1n))

/** The smallest k with 1/k at most r (r above 0): the biggest unit fraction that fits. */
export const biggestFit = (r: Frac): bigint => (r.d + r.n - 1n) / r.n

/**
 * The next greedy piece for what is left: the biggest unit fraction that fits
 * and is not used yet. Null when nothing is left.
 */
export function greedyPiece(left: Frac, used: readonly bigint[]): bigint | null {
  if (left.n <= 0n) return null
  let k = biggestFit(left)
  while (used.includes(k)) k++
  return k
}

/** The greedy split (Fibonacci–Sylvester): take the biggest unit fraction that fits, again and again. */
export function greedySplit(target: Frac, maxPieces = Infinity): bigint[] {
  const pieces: bigint[] = []
  let left = target
  while (left.n > 0n && pieces.length < maxPieces) {
    const k = biggestFit(left)
    pieces.push(k)
    left = sub(left, frac(1n, k))
  }
  return pieces
}

/**
 * The 2/n table of the Rhind papyrus: 2/n for each odd n from 3 to 101, as the
 * scribe split it into distinct unit fractions. Source: the table as given on
 * Wikipedia's "Rhind Mathematical Papyrus 2/n table". Tests check every row sums exactly.
 */
export const RHIND_2N_TABLE: Readonly<Record<number, readonly number[]>> = {
  3: [2, 6],
  5: [3, 15],
  7: [4, 28],
  9: [6, 18],
  11: [6, 66],
  13: [8, 52, 104],
  15: [10, 30],
  17: [12, 51, 68],
  19: [12, 76, 114],
  21: [14, 42],
  23: [12, 276],
  25: [15, 75],
  27: [18, 54],
  29: [24, 58, 174, 232],
  31: [20, 124, 155],
  33: [22, 66],
  35: [30, 42],
  37: [24, 111, 296],
  39: [26, 78],
  41: [24, 246, 328],
  43: [42, 86, 129, 301],
  45: [30, 90],
  47: [30, 141, 470],
  49: [28, 196],
  51: [34, 102],
  53: [30, 318, 795],
  55: [30, 330],
  57: [38, 114],
  59: [36, 236, 531],
  61: [40, 244, 488, 610],
  63: [42, 126],
  65: [39, 195],
  67: [40, 335, 536],
  69: [46, 138],
  71: [40, 568, 710],
  73: [60, 219, 292, 365],
  75: [50, 150],
  77: [44, 308],
  79: [60, 237, 316, 790],
  81: [54, 162],
  83: [60, 332, 415, 498],
  85: [51, 255],
  87: [58, 174],
  89: [60, 356, 534, 890],
  91: [70, 130],
  93: [62, 186],
  95: [60, 380, 570],
  97: [56, 679, 776],
  99: [66, 198],
  101: [101, 202, 303, 606],
}

/** The table's split of num/den, when it is 2/n with n odd from 3 to 101, as written (2/n, not reduced). */
export function tableSplit(num: number, den: number): bigint[] | null {
  if (num !== 2) return null
  const row = RHIND_2N_TABLE[den]
  return row ? row.map(BigInt) : null
}

/** "1/4 + 1/28" */
export const showUnits = (dens: readonly bigint[]) => dens.map((k) => `1/${k}`).join(' + ')

/**
 * The circle rule: take away 1/k of the diameter and square the rest. It gives a
 * circle's area as ((k − 1)/k × d)², the same as using π ≈ 4(k − 1)²/k²
 * (256/81 for k = 9).
 */
export function circleRule(diameter: number, k: number) {
  const side = ((k - 1) / k) * diameter
  const square = side * side
  const circle = (Math.PI * diameter * diameter) / 4
  const impliedPi = frac(4 * (k - 1) ** 2, k * k)
  return { cut: diameter / k, side, square, circle, impliedPi, error: square - circle, relativeError: square / circle - 1 }
}

/** A number to at most this many decimals, with no trailing zeros: 8, 63.62, 0.38. */
export function decimal(x: number, places = 2): string {
  const s = x.toFixed(places)
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s
}

// Params

export type Mode = 'split' | 'rhind-circle'
export const MAX_FRACTIONS = 6
export const MAX_DENOMINATOR = 999
export const MAX_PIECES = 8
/** The biggest denominator a player can type. */
export const MAX_TYPED = 999_999
export const DIAMETER_MAX = 99
export const TAKE_AWAY_MIN = 2
export const TAKE_AWAY_MAX = 20

export interface UnitFractionParams {
  mode: Mode
  fractions: [number, number][]
  /** The pieces the figure draws under the first fraction. */
  pieces: bigint[]
  diameter: number
  takeAway: number
}

const isWhole = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)

export const isFraction = (v: unknown): v is [number, number] =>
  Array.isArray(v) &&
  v.length === 2 &&
  isWhole(v[0]) &&
  isWhole(v[1]) &&
  v[0] >= 2 &&
  v[0] < v[1] &&
  v[1] <= MAX_DENOMINATOR

/** The figure's pieces by default: the 2/n table's split when there is one, otherwise the greedy one. */
export const defaultPieces = ([num, den]: [number, number]) => tableSplit(num, den) ?? greedySplit(frac(num, den), MAX_PIECES)

/** Params with safe fallbacks, so a bad file never crashes a card (validate() reports it). */
export function readParams(params: Record<string, unknown>): UnitFractionParams {
  const mode: Mode = params.mode === 'rhind-circle' ? 'rhind-circle' : 'split'
  const listed = Array.isArray(params.fractions) ? params.fractions.filter(isFraction).slice(0, MAX_FRACTIONS) : []
  const fractions: [number, number][] = listed.length ? listed.map(([n, d]) => [n, d]) : [[2, 7]]
  const target = frac(fractions[0][0], fractions[0][1])
  let pieces = defaultPieces(fractions[0])
  if (Array.isArray(params.pieces) && params.pieces.every((k) => isWhole(k) && k >= 2 && k <= MAX_TYPED)) {
    const given = (params.pieces as number[]).map(BigInt)
    if (new Set(given).size === given.length && compare(sumOfUnits(given), target) <= 0) pieces = given
  }
  const diameter = isWhole(params.diameter) && params.diameter >= 1 && params.diameter <= DIAMETER_MAX ? params.diameter : 9
  const takeAway =
    isWhole(params.takeAway) && params.takeAway >= TAKE_AWAY_MIN && params.takeAway <= TAKE_AWAY_MAX ? params.takeAway : 9
  return { mode, fractions, pieces, diameter, takeAway }
}
