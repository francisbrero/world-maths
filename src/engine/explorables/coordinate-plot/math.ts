// Curves on a Cartesian grid: their equations, values and the area under them.

export const FAMILIES = ['line', 'parabola', 'circle', 'cubic'] as const
export type Family = (typeof FAMILIES)[number]

export interface Coefficient {
  name: string
  min: number
  max: number
  step: number
  start: number
}

/** The sliders for each family, in the order their coefficients are given. */
export const COEFFICIENTS: Record<Family, Coefficient[]> = {
  // y = mx + c
  line: [
    { name: 'm', min: -3, max: 3, step: 0.5, start: 1 },
    { name: 'c', min: -4, max: 4, step: 0.5, start: 1 },
  ],
  // y = ax² + bx + c
  parabola: [
    { name: 'a', min: -2, max: 2, step: 0.25, start: 1 },
    { name: 'b', min: -4, max: 4, step: 0.5, start: 0 },
    { name: 'c', min: -4, max: 4, step: 0.5, start: 0 },
  ],
  // (x − h)² + (y − k)² = r²
  circle: [
    { name: 'h', min: -3, max: 3, step: 0.5, start: 0 },
    { name: 'k', min: -3, max: 3, step: 0.5, start: 0 },
    { name: 'r', min: 0.5, max: 4, step: 0.5, start: 3 },
  ],
  // y = ax³ + bx² + cx + d
  cubic: [
    { name: 'a', min: -1, max: 1, step: 0.25, start: 1 },
    { name: 'b', min: -2, max: 2, step: 0.5, start: 0 },
    { name: 'c', min: -4, max: 4, step: 0.5, start: -3 },
    { name: 'd', min: -4, max: 4, step: 0.5, start: 0 },
  ],
}

/** The plot shows x and y from −LIMIT to LIMIT. */
export const LIMIT = 5

/** Polynomial coefficients from the constant term up: [c0, c1, c2, c3]. Not for circles. */
export function polynomial(family: Exclude<Family, 'circle'>, k: number[]): number[] {
  if (family === 'line') return [k[1], k[0]]
  if (family === 'parabola') return [k[2], k[1], k[0]]
  return [k[3], k[2], k[1], k[0]]
}

export function evaluate(poly: number[], x: number): number {
  return poly.reduceRight((acc, c) => acc * x + c, 0)
}

/** The signed area between the curve and the x-axis from x = from to x = to: ∫ p(x) dx. */
export function integral(poly: number[], from: number, to: number): number {
  return poly.reduce((sum, c, i) => sum + (c * (to ** (i + 1) - from ** (i + 1))) / (i + 1), 0)
}

/** True when some part of the curve between from and to lies below the x-axis. */
export function dipsBelow(poly: number[], from: number, to: number): boolean {
  for (let i = 0; i <= 200; i++) {
    if (evaluate(poly, from + ((to - from) * i) / 200) < -1e-9) return true
  }
  return false
}

/** True when n has at most 2 decimals. */
export function isExact(n: number): boolean {
  return Math.abs(n - Math.round(n * 100) / 100) < 1e-9
}

/** At most 2 decimals, a true minus sign. */
export function formatNumber(n: number): string {
  const rounded = Math.round(n * 100) / 100
  return String(Object.is(rounded, -0) ? 0 : rounded).replace('-', '−')
}

/** "= 2.5" or "≈ 2.67". */
export function equalsText(n: number): string {
  return `${isExact(n) ? '=' : '≈'} ${formatNumber(n)}`
}

const POWERS = ['', 'x', 'x²', 'x³']

/** "x² − 2", "−0.5x³ + x", "0": a polynomial in the usual order, highest power first. */
export function formatPolynomial(poly: number[]): string {
  let text = ''
  for (let i = poly.length - 1; i >= 0; i--) {
    const c = poly[i]
    if (c === 0) continue
    const size = Math.abs(c)
    const body = i > 0 && size === 1 ? POWERS[i] : `${formatNumber(size)}${POWERS[i]}`
    if (text === '') text = c < 0 ? `−${body}` : body
    else text += c < 0 ? ` − ${body}` : ` + ${body}`
  }
  return text || '0'
}

function shifted(variable: string, by: number): string {
  if (by === 0) return `${variable}²`
  return by > 0 ? `(${variable} − ${formatNumber(by)})²` : `(${variable} + ${formatNumber(-by)})²`
}

/** The curve's equation as players read it. */
export function formatEquation(family: Family, k: number[]): string {
  if (family === 'circle') {
    const [h, kk, r] = k
    return `${shifted('x', h)} + ${shifted('y', kk)} = ${formatNumber(r * r)}`
  }
  return `y = ${formatPolynomial(polynomial(family, k))}`
}
