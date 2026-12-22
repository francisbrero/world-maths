// Exact arithmetic on y² = x³ + ax + b: rational numbers as BigInt fractions,
// the chord-and-tangent addition of points, a search for rational points with
// small denominators, and the real curve sampled for drawing.

export interface Q {
  n: bigint
  d: bigint
}

function bgcd(a: bigint, b: bigint): bigint {
  if (a < 0n) a = -a
  if (b < 0n) b = -b
  while (b) [a, b] = [b, a % b]
  return a
}

export function q(n: bigint | number, d: bigint | number = 1n): Q {
  let num = BigInt(n)
  let den = BigInt(d)
  if (den === 0n) throw new Error('zero denominator')
  if (den < 0n) {
    num = -num
    den = -den
  }
  const g = bgcd(num, den) || 1n
  return { n: num / g, d: den / g }
}

export const qAdd = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d)
export const qSub = (a: Q, b: Q) => q(a.n * b.d - b.n * a.d, a.d * b.d)
export const qMul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d)
export const qDiv = (a: Q, b: Q) => q(a.n * b.d, a.d * b.n)
export const qNeg = (a: Q) => q(-a.n, a.d)
export const qEq = (a: Q, b: Q) => a.n === b.n && a.d === b.d
export const qNum = (a: Q) => Number(a.n) / Number(a.d)

export function qText(a: Q): string {
  const sign = a.n < 0n ? '−' : ''
  const n = a.n < 0n ? -a.n : a.n
  return a.d === 1n ? `${sign}${n}` : `${sign}${n}/${a.d}`
}

/** A point on the curve; null is the point at infinity, O. */
export type Point = { x: Q; y: Q } | null

export function pointText(p: Point): string {
  return p ? `(${qText(p.x)}, ${qText(p.y)})` : 'O'
}

export function samePoint(p: Point, r: Point): boolean {
  if (!p || !r) return p === r
  return qEq(p.x, r.x) && qEq(p.y, r.y)
}

export function onCurve(p: Point, a: number, b: number): boolean {
  if (!p) return true
  const rhs = qAdd(qAdd(qMul(qMul(p.x, p.x), p.x), qMul(q(a), p.x)), q(b))
  return qEq(qMul(p.y, p.y), rhs)
}

/** 4a³ + 27b² = 0: the cubic has a repeated root, so the curve has a cusp or a node. */
export function isSingular(a: number, b: number): boolean {
  return 4 * a ** 3 + 27 * b ** 2 === 0
}

/**
 * P + Q by chords and tangents: the line through P and Q (the tangent if P = Q)
 * meets the curve in a third point; P + Q is its mirror image in the x-axis.
 */
export function addPoints(p: Point, r: Point, a: number): Point {
  if (!p) return r
  if (!r) return p
  let slope: Q
  if (qEq(p.x, r.x)) {
    if (!qEq(p.y, r.y) || p.y.n === 0n) return null
    slope = qDiv(qAdd(qMul(q(3), qMul(p.x, p.x)), q(a)), qMul(q(2), p.y))
  } else {
    slope = qDiv(qSub(r.y, p.y), qSub(r.x, p.x))
  }
  const x = qSub(qSub(qMul(slope, slope), p.x), r.x)
  const y = qSub(qMul(slope, qSub(p.x, x)), p.y)
  return { x, y }
}

/** The third point where the line through P and Q meets the curve: the mirror image of P + Q. */
export function thirdPoint(p: Point, r: Point, a: number): Point {
  const sum = addPoints(p, r, a)
  return sum ? { x: sum.x, y: qNeg(sum.y) } : null
}

function isqrt(n: bigint): bigint {
  if (n < 2n) return n
  let x = BigInt(Math.floor(Math.sqrt(Number(n))))
  while (x * x > n) x -= 1n
  while ((x + 1n) * (x + 1n) <= n) x += 1n
  return x
}

export interface View {
  x: [number, number]
  y: [number, number]
}

export const DEFAULT_VIEW: View = { x: [-3, 4], y: [-7, 7] }

/** The sliders run over a and b from −10 to 10. */
export const COEFFICIENT_RANGE = 10

/**
 * Every rational point in the view whose x has denominator d² for d up to
 * maxDen. A rational point has x = p/d² and y = s/d³ in lowest terms, so it
 * is on the curve exactly when p³ + a·p·d⁴ + b·d⁶ is the square s².
 */
export function rationalPoints(a: number, b: number, view: View = DEFAULT_VIEW, maxDen = 4): NonNullable<Point>[] {
  const found: NonNullable<Point>[] = []
  for (let d = 1; d <= maxDen; d++) {
    const d2 = d * d
    for (let p = Math.ceil(view.x[0] * d2); p <= Math.floor(view.x[1] * d2); p++) {
      if (d > 1 && Number(bgcd(BigInt(p), BigInt(d))) !== 1) continue
      const P = BigInt(p)
      const D = BigInt(d)
      const n = P ** 3n + BigInt(a) * P * D ** 4n + BigInt(b) * D ** 6n
      if (n < 0n) continue
      const s = isqrt(n)
      if (s * s !== n) continue
      const x = q(P, D * D)
      for (const sign of s === 0n ? [1n] : [1n, -1n]) {
        const y = q(sign * s, D ** 3n)
        const yy = qNum(y)
        if (yy >= view.y[0] && yy <= view.y[1]) found.push({ x, y })
      }
    }
  }
  return found.sort((u, v) => qNum(u.x) - qNum(v.x) || qNum(v.y) - qNum(u.y))
}

const f = (x: number, a: number, b: number) => x ** 3 + a * x + b

/** Real roots of x³ + ax + b where it changes sign, by bisection. */
export function signChangeRoots(a: number, b: number, lo: number, hi: number): number[] {
  const roots: number[] = []
  const steps = 2000
  let x0 = lo
  let f0 = f(x0, a, b)
  for (let i = 1; i <= steps; i++) {
    const x1 = lo + ((hi - lo) * i) / steps
    const f1 = f(x1, a, b)
    if (f0 === 0) roots.push(x0)
    else if (f0 * f1 < 0) {
      let l = x0
      let r = x1
      for (let k = 0; k < 60; k++) {
        const m = (l + r) / 2
        if (f(l, a, b) * f(m, a, b) <= 0) r = m
        else l = m
      }
      roots.push((l + r) / 2)
    }
    x0 = x1
    f0 = f1
  }
  if (f0 === 0) roots.push(x0)
  return roots
}

/** Polylines tracing the real curve inside the view's x range (y is clipped when drawn). */
export function curvePaths(a: number, b: number, view: View = DEFAULT_VIEW, samples = 160): [number, number][][] {
  const [xMin, xMax] = view.x
  const roots = signChangeRoots(a, b, xMin, xMax)
  const cuts = [xMin, ...roots, xMax]
  const paths: [number, number][][] = []
  for (let i = 0; i < cuts.length - 1; i++) {
    const l = cuts[i]
    const r = cuts[i + 1]
    if (r - l < 1e-9 || f((l + r) / 2, a, b) < 0) continue
    const upper: [number, number][] = []
    for (let k = 0; k <= samples; k++) {
      // Cluster samples at both ends, where a root makes the curve turn vertical.
      const t = (1 - Math.cos((Math.PI * k) / samples)) / 2
      const x = l + (r - l) * t
      upper.push([x, Math.sqrt(Math.max(0, f(x, a, b)))])
    }
    const lower = upper.map(([x, y]) => [x, -y] as [number, number])
    const lRoot = i > 0
    const rRoot = i < cuts.length - 2
    if (lRoot) paths.push([...upper.slice().reverse(), ...lower.slice(1)])
    else if (rRoot) paths.push([...upper, ...lower.slice(0, -1).reverse()])
    else paths.push(upper, lower)
  }
  return paths
}

/** "y² = x³ − 2x + 1", leaving out zero terms. */
export function equationText(a: number, b: number): string {
  let text = 'y² = x³'
  if (a !== 0) text += ` ${a < 0 ? '−' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}x`
  if (b !== 0) text += ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}`
  return text
}

/**
 * A pair to show addition with: two different points whose sum and third point
 * lie in the view, else a point doubled under the same condition.
 */
export function pickPair(points: NonNullable<Point>[], a: number, view: View = DEFAULT_VIEW): [NonNullable<Point>, NonNullable<Point>] | null {
  const inView = (p: Point) => !!p && qNum(p.x) >= view.x[0] && qNum(p.x) <= view.x[1] && qNum(p.y) >= view.y[0] && qNum(p.y) <= view.y[1]
  // The clearest picture: the third point is a new point, not P or Q again (the line is not a tangent there).
  const ok = (p: NonNullable<Point>, r: NonNullable<Point>, strict: boolean) => {
    const third = thirdPoint(p, r, a)
    if (!inView(addPoints(p, r, a)) || !inView(third)) return false
    return !strict || (!samePoint(third, p) && !samePoint(third, r))
  }
  for (const strict of [true, false]) {
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        if (ok(points[i], points[j], strict)) return [points[i], points[j]]
      }
    }
    for (const p of points) if (ok(p, p, strict)) return [p, p]
  }
  return null
}
