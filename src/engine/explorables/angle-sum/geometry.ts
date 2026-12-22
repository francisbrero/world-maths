// The maths behind the angle-sum widget: a triangle's angles on three surfaces.
// Points are in model coordinates: the unit disc (hyperbolic, sphere) or the
// square [-1, 1]² (flat), with y pointing down as on screen. Angles are unsigned,
// so the orientation of y doesn't change them.

export type Surface = 'flat' | 'hyperbolic' | 'sphere'
export const SURFACES: readonly Surface[] = ['flat', 'hyperbolic', 'sphere']

export type Point = { x: number; y: number }
export type Triangle = [Point, Point, Point]
type Vec3 = [number, number, number]

const DEG = 180 / Math.PI

/** The unsigned angle between two plane vectors, in radians (0 to π). */
function between(u: Point, v: Point): number {
  return Math.atan2(Math.abs(u.x * v.y - u.y * v.x), u.x * v.x + u.y * v.y)
}

const sub = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y })

// Complex arithmetic on points, for the Poincaré disc.
const mul = (a: Point, b: Point): Point => ({ x: a.x * b.x - a.y * b.y, y: a.x * b.y + a.y * b.x })
const div = (a: Point, b: Point): Point => {
  const d = b.x * b.x + b.y * b.y
  return { x: (a.x * b.x + a.y * b.y) / d, y: (a.y * b.x - a.x * b.y) / d }
}
const conj = (a: Point): Point => ({ x: a.x, y: -a.y })

/** The disc isometry that moves p to the centre: z ↦ (z − p) / (1 − p̄z). */
export function toCentre(p: Point, z: Point): Point {
  return div(sub(z, p), sub({ x: 1, y: 0 }, mul(conj(p), z)))
}

/** Its inverse, which moves the centre back to p: w ↦ (w + p) / (1 + p̄w). */
export function fromCentre(p: Point, w: Point): Point {
  const top = { x: w.x + p.x, y: w.y + p.y }
  const bottom = mul(conj(p), w)
  return div(top, { x: 1 + bottom.x, y: bottom.y })
}

// The sphere seen from outside, orthographically: a disc point is the front-facing point above it.
export function lift(p: Point): Vec3 {
  return [p.x, p.y, Math.sqrt(Math.max(0, 1 - p.x * p.x - p.y * p.y))]
}
const flatten = (v: Vec3): Point => ({ x: v[0], y: v[1] })
const dot3 = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const scale3 = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k]
const add3 = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const unit3 = (a: Vec3): Vec3 => scale3(a, 1 / Math.hypot(a[0], a[1], a[2]))

/** The direction a great circle leaves a towards b, in the tangent plane at a (unit length). */
function sphereTangent(a: Vec3, b: Vec3): Vec3 {
  return unit3(add3(b, scale3(a, -dot3(a, b))))
}

/**
 * The angle at corner a of the triangle a, b, c on the surface, in radians.
 * Flat: between the straight sides. Hyperbolic (Poincaré disc): the disc is
 * conformal, so it is the angle between the arcs' tangents; moving a to the
 * centre makes both sides straight, so it is the angle between the images of
 * b and c. Sphere: the angle between the great circles' tangents at a.
 */
export function cornerAngle(surface: Surface, a: Point, b: Point, c: Point): number {
  if (surface === 'flat') return between(sub(b, a), sub(c, a))
  if (surface === 'hyperbolic') return between(toCentre(a, b), toCentre(a, c))
  const [A, B, C] = [lift(a), lift(b), lift(c)]
  const [u, v] = [sphereTangent(A, B), sphereTangent(A, C)]
  return Math.acos(Math.max(-1, Math.min(1, dot3(u, v))))
}

/** The three angles, in degrees, in corner order. */
export function angles(surface: Surface, [a, b, c]: Triangle): [number, number, number] {
  return [cornerAngle(surface, a, b, c) * DEG, cornerAngle(surface, b, c, a) * DEG, cornerAngle(surface, c, a, b) * DEG]
}

/** Points along the side from a to b: a straight line, a disc geodesic (an arc meeting the rim at right angles) or a great circle. */
export function side(surface: Surface, a: Point, b: Point, steps = 32): Point[] {
  const ts = Array.from({ length: steps + 1 }, (_, i) => i / steps)
  if (surface === 'flat') return ts.map((t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }))
  if (surface === 'hyperbolic') {
    // The arc of the circle through a and b that meets the rim at right angles:
    // its centre c has c·a = (1 + |a|²) / 2 and c·b = (1 + |b|²) / 2.
    const det = a.x * b.y - a.y * b.x
    if (Math.abs(det) < 1e-9) return side('flat', a, b, steps)
    const [ka, kb] = [(1 + a.x * a.x + a.y * a.y) / 2, (1 + b.x * b.x + b.y * b.y) / 2]
    const c = { x: (ka * b.y - kb * a.y) / det, y: (a.x * kb - b.x * ka) / det }
    const r = Math.hypot(a.x - c.x, a.y - c.y)
    const from = Math.atan2(a.y - c.y, a.x - c.x)
    const to = Math.atan2(b.y - c.y, b.x - c.x)
    // The arc inside the disc is always less than half the circle: take the short way round.
    let sweep = to - from
    if (sweep > Math.PI) sweep -= 2 * Math.PI
    if (sweep < -Math.PI) sweep += 2 * Math.PI
    return ts.map((t) => ({ x: c.x + r * Math.cos(from + sweep * t), y: c.y + r * Math.sin(from + sweep * t) }))
  }
  const [A, B] = [lift(a), lift(b)]
  const omega = Math.acos(Math.max(-1, Math.min(1, dot3(A, B))))
  if (omega < 1e-9) return ts.map(() => a)
  return ts.map((t) => {
    const s = Math.sin(omega)
    return flatten(add3(scale3(A, Math.sin((1 - t) * omega) / s), scale3(B, Math.sin(t * omega) / s)))
  })
}

/**
 * A small angle mark at corner a, between the sides to b and c: an arc of the
 * given model radius, and the point where the angle's label goes.
 */
export function angleMark(surface: Surface, a: Point, b: Point, c: Point, radius: number, labelRadius: number) {
  const steps = 16
  if (surface === 'sphere') {
    const A = lift(a)
    const e1 = sphereTangent(A, lift(b))
    const t2 = sphereTangent(A, lift(c))
    const angle = Math.acos(Math.max(-1, Math.min(1, dot3(e1, t2))))
    // e2: the unit tangent at A, at right angles to e1, on c's side.
    const e2raw = add3(t2, scale3(e1, -dot3(e1, t2)))
    const e2 = Math.hypot(...e2raw) < 1e-12 ? e1 : unit3(e2raw)
    const at = (theta: number, r: number) => {
      const dir = add3(scale3(e1, Math.cos(theta)), scale3(e2, Math.sin(theta)))
      return flatten(add3(scale3(A, Math.cos(r)), scale3(dir, Math.sin(r))))
    }
    return {
      arc: Array.from({ length: steps + 1 }, (_, i) => at((angle * i) / steps, radius)),
      label: at(angle / 2, labelRadius),
    }
  }
  // Flat and hyperbolic: the drawing is conformal, so the mark is a plain arc between the tangents.
  const d1 = surface === 'flat' ? sub(b, a) : toCentre(a, b)
  const d2 = surface === 'flat' ? sub(c, a) : toCentre(a, c)
  const start = Math.atan2(d1.y, d1.x)
  const signed = Math.atan2(d1.x * d2.y - d1.y * d2.x, d1.x * d2.x + d1.y * d2.y)
  const at = (theta: number, r: number) => ({ x: a.x + r * Math.cos(theta), y: a.y + r * Math.sin(theta) })
  return {
    arc: Array.from({ length: steps + 1 }, (_, i) => at(start + (signed * i) / steps, radius)),
    label: at(start + signed / 2, labelRadius),
  }
}

/**
 * Whole degrees that add up to the rounded total (largest remainder), so the
 * readout never shows 60° + 60° + 61° = 180°. Each value is its own floor or ceiling.
 */
export function roundToTotal(values: number[]): { parts: number[]; total: number } {
  const total = Math.round(values.reduce((s, v) => s + v, 0))
  const floors = values.map(Math.floor)
  let missing = total - floors.reduce((s, v) => s + v, 0)
  const order = values.map((v, i) => ({ i, rest: v - Math.floor(v) })).sort((p, q) => q.rest - p.rest)
  const parts = [...floors]
  for (const { i } of order) {
    if (missing <= 0) break
    parts[i] += 1
    missing -= 1
  }
  return { parts, total }
}

/** Whole-degree angles that add up to the shown total, and how that total compares with 180°. */
export function readTriangle(surface: Surface, triangle: Triangle) {
  const { parts, total } = roundToTotal(angles(surface, triangle))
  let verdict: string
  if (surface === 'flat') verdict = 'exactly 180°'
  else if (surface === 'hyperbolic') verdict = total < 180 ? `${180 - total}° less than 180°` : 'just under 180°'
  else verdict = total > 180 ? `${total - 180}° more than 180°` : 'just over 180°'
  return { parts, total, verdict }
}

/** Where a point may sit: inside the sheet (flat) or inside the disc, short of the rim. */
export function clampToSurface(surface: Surface, p: Point): Point {
  const limit = surface === 'flat' ? 0.9 : 0.93
  if (surface === 'flat') return { x: Math.max(-limit, Math.min(limit, p.x)), y: Math.max(-limit, Math.min(limit, p.y)) }
  const r = Math.hypot(p.x, p.y)
  return r <= limit ? p : { x: (p.x / r) * limit, y: (p.y / r) * limit }
}

/** No angle may open past this: three corners on one line would read 0° + 0° + 180° on every surface. */
export const MAX_ANGLE = 170

/**
 * The triangle with corner i moved to `to` (kept on the surface), or null when
 * the move would bring two corners together or squash the triangle flat.
 */
export function tryMove(surface: Surface, triangle: Triangle, i: number, to: Point): Triangle | null {
  const p = clampToSurface(surface, to)
  if (!isFarFromOthers(p, triangle.filter((_, j) => j !== i))) return null
  const next = [...triangle] as Triangle
  next[i] = p
  if (Math.max(...angles(surface, next)) >= MAX_ANGLE) return null
  return next
}

/** Corners must stay apart, or the triangle has no angles to measure. */
export const MIN_GAP = 0.14

export function isFarFromOthers(p: Point, others: Point[]): boolean {
  return others.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= MIN_GAP)
}

/** An equilateral triangle centred on the middle of the surface, corner at the top. */
export function equilateral(radius: number, turn = 0): Triangle {
  const corner = (k: number) => {
    const t = -Math.PI / 2 + turn + (k * 2 * Math.PI) / 3
    return { x: radius * Math.cos(t), y: radius * Math.sin(t) }
  }
  return [corner(0), corner(1), corner(2)]
}

/** Starting triangles for each surface, the first one shown first; "New triangle" steps through them. */
export const PRESETS: Record<Surface, Triangle[]> = {
  flat: [
    [{ x: -0.1, y: -0.7 }, { x: 0.75, y: 0.55 }, { x: -0.7, y: 0.4 }],
    [{ x: -0.75, y: -0.6 }, { x: 0.8, y: 0.7 }, { x: -0.6, y: 0.75 }],
    [{ x: -0.8, y: 0.1 }, { x: 0.8, y: -0.2 }, { x: 0.1, y: 0.45 }],
  ],
  hyperbolic: [
    [{ x: -0.05, y: -0.62 }, { x: 0.6, y: 0.4 }, { x: -0.6, y: 0.3 }],
    equilateral(0.88, 0.2),
    equilateral(0.25),
  ],
  sphere: [
    [{ x: -0.05, y: -0.62 }, { x: 0.62, y: 0.4 }, { x: -0.6, y: 0.32 }],
    equilateral(0.88, 0.2),
    equilateral(0.25),
  ],
}
