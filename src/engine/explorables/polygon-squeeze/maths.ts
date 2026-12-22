// Regular polygons inside and outside a circle of diameter 1: their perimeters
// squeeze the circle's circumference, π, between two bounds.

/** The fewest and most sides the widget accepts. */
export const SIDES_FLOOR = 3
export const SIDES_CEILING = 100_000

/** Perimeters of the regular n-gons inside and outside a circle of diameter 1. */
export function bounds(sides: number): { lower: number; upper: number } {
  const half = Math.PI / sides
  return { lower: sides * Math.sin(half), upper: sides * Math.tan(half) }
}

/**
 * Decimals to show: enough that the two bounds differ in the last two or so
 * places, never fewer than 5 or more than 9 (a double still holds them).
 */
export function decimalsFor(sides: number): number {
  const { lower, upper } = bounds(sides)
  return Math.min(9, Math.max(5, Math.ceil(-Math.log10(upper - lower)) + 1))
}

/** x rounded down (lower bound) or up (upper bound) to d decimals, so the shown inequality stays true. */
export function roundOut(x: number, decimals: number, direction: 'down' | 'up'): string {
  const scale = 10 ** decimals
  const scaled = x * scale
  // Guard against a product like 314159.99999999997 that is really an integer.
  const nearest = Math.round(scaled)
  const whole = Math.abs(scaled - nearest) < 1e-7 ? nearest : direction === 'down' ? Math.floor(scaled) : Math.ceil(scaled)
  return (whole / scale).toFixed(decimals)
}

/** The bounds as shown: the lower rounded down, the upper rounded up. */
export function shownBounds(sides: number): { lower: string; upper: string; decimals: number } {
  const decimals = decimalsFor(sides)
  const { lower, upper } = bounds(sides)
  return { lower: roundOut(lower, decimals, 'down'), upper: roundOut(upper, decimals, 'up'), decimals }
}

/**
 * The digits both shown bounds start with. π lies between them, so π starts
 * with these digits too. "3." becomes "3".
 */
export function settledDigits(lower: string, upper: string): string {
  let i = 0
  while (i < lower.length && lower[i] === upper[i]) i++
  return lower.slice(0, i).replace(/\.$/, '')
}

/** The vertices of a regular n-gon, one vertex straight up (or turned by half a side). */
export function polygonPoints(sides: number, radius: number, cx: number, cy: number, halfTurn = false): string {
  const points: string[] = []
  const offset = -Math.PI / 2 + (halfTurn ? Math.PI / sides : 0)
  for (let k = 0; k < sides; k++) {
    const a = offset + (2 * Math.PI * k) / sides
    points.push(`${(cx + radius * Math.cos(a)).toFixed(2)},${(cy + radius * Math.sin(a)).toFixed(2)}`)
  }
  return points.join(' ')
}

/**
 * The doubling method without π: from the hexagon (inside perimeter 3,
 * outside 2√3 for diameter 1), each doubling takes the harmonic mean for the
 * outside and then the geometric mean for the inside. Used to check bounds().
 */
export function doubledFromHexagon(doublings: number): { sides: number; lower: number; upper: number } {
  let sides = 6
  let lower = 3
  let upper = 2 * Math.sqrt(3)
  for (let i = 0; i < doublings; i++) {
    upper = (2 * upper * lower) / (upper + lower)
    lower = Math.sqrt(upper * lower)
    sides *= 2
  }
  return { sides, lower, upper }
}

export interface SqueezeParams {
  minSides: number
  maxSides: number
  marks: number[]
  /** The sides drawn first, and in figure mode. */
  sides: number
}

const isWhole = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)

/** Params with safe fallbacks, so a bad file never crashes a card (validate() reports it). */
export function readParams(params: Record<string, unknown>): SqueezeParams {
  const minSides = isWhole(params.minSides) && params.minSides >= SIDES_FLOOR ? Math.min(params.minSides, SIDES_CEILING - 1) : 6
  const maxSides =
    isWhole(params.maxSides) && params.maxSides > minSides ? Math.min(params.maxSides, SIDES_CEILING) : Math.max(minSides + 1, 96)
  const inRange = (n: number) => n >= minSides && n <= maxSides
  const marks = Array.isArray(params.marks) ? [...new Set(params.marks.filter(isWhole).filter(inRange))].sort((a, b) => a - b) : []
  const sides = isWhole(params.sides) && inRange(params.sides) ? params.sides : Math.min(Math.max(6, minSides), maxSides)
  return { minSides, maxSides, marks, sides }
}
