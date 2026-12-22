import { describe, expect, it } from 'vitest'
import {
  MAX_ANGLE,
  PRESETS,
  angles,
  clampToSurface,
  cornerAngle,
  equilateral,
  lift,
  readTriangle,
  roundToTotal,
  side,
  toCentre,
  tryMove,
  type Point,
  type Triangle,
} from './geometry'

const sum = (t: Triangle, s: 'flat' | 'hyperbolic' | 'sphere') => angles(s, t).reduce((a, b) => a + b, 0)

// A fixed spread of triangles inside the disc (and the sheet).
const TRIANGLES: Triangle[] = ([
  [{ x: 0.1, y: 0.2 }, { x: -0.5, y: 0.3 }, { x: 0.2, y: -0.6 }],
  [{ x: -0.8, y: -0.1 }, { x: 0.7, y: 0.4 }, { x: 0.05, y: 0.85 }],
  [{ x: 0.3, y: 0.3 }, { x: 0.35, y: 0.32 }, { x: 0.31, y: 0.4 }],
  [{ x: -0.6, y: 0.6 }, { x: 0.6, y: 0.6 }, { x: 0, y: -0.85 }],
  ...PRESETS.flat,
  ...PRESETS.hyperbolic,
  ...PRESETS.sphere,
] as Triangle[]).filter((t) => t.every((p) => Math.hypot(p.x, p.y) < 0.95))

describe('flat paper', () => {
  it('adds up to 180° for every triangle', () => {
    for (const t of TRIANGLES) expect(sum(t, 'flat')).toBeCloseTo(180, 9)
  })

  it('measures a right angle and a 45°', () => {
    const t: Triangle = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }]
    const [a, b, c] = angles('flat', t)
    expect(a).toBeCloseTo(90, 9)
    expect(b).toBeCloseTo(45, 9)
    expect(c).toBeCloseTo(45, 9)
  })
})

describe('hyperbolic disc (Poincaré model)', () => {
  it('matches cot(α/2) = √3·cosh R for an equilateral triangle of circumradius R', () => {
    for (const r of [0.1, 0.25, 0.5, 0.74, 0.9]) {
      const R = 2 * Math.atanh(r)
      const expected = (2 * Math.atan(1 / (Math.sqrt(3) * Math.cosh(R))) * 180) / Math.PI
      for (const angle of angles('hyperbolic', equilateral(r, 0.4))) expect(angle).toBeCloseTo(expected, 9)
    }
  })

  it('matches tan A = tanh a / sinh b in a right triangle with a corner at the centre', () => {
    const [p, q] = [0.6, 0.3]
    const t: Triangle = [{ x: 0, y: 0 }, { x: p, y: 0 }, { x: 0, y: q }]
    const [o, atP] = angles('hyperbolic', t)
    const opposite = 2 * Math.atanh(q)
    const adjacent = 2 * Math.atanh(p)
    expect(o).toBeCloseTo(90, 9)
    expect(atP).toBeCloseTo((Math.atan(Math.tanh(opposite) / Math.sinh(adjacent)) * 180) / Math.PI, 9)
  })

  it('adds up to less than 180°, and close to 180° for a tiny triangle', () => {
    for (const t of TRIANGLES) expect(sum(t, 'hyperbolic')).toBeLessThan(180)
    const tiny: Triangle = [{ x: 0.001, y: 0 }, { x: 0, y: 0.001 }, { x: -0.001, y: -0.001 }]
    expect(sum(tiny, 'hyperbolic')).toBeCloseTo(180, 3)
  })

  it('gives the same angles after an isometry of the disc moves the triangle', () => {
    const move = { x: 0.3, y: -0.45 }
    for (const t of TRIANGLES) {
      const moved = t.map((p) => toCentre(move, p)) as Triangle
      const [a, b] = [angles('hyperbolic', t), angles('hyperbolic', moved)]
      for (let i = 0; i < 3; i += 1) expect(b[i]).toBeCloseTo(a[i], 8)
    }
  })

  it('draws each side along the geodesic, leaving the corner at the measured angle', () => {
    for (const [a, b, c] of TRIANGLES) {
      const ab = side('hyperbolic', a, b, 64)
      expect(ab[0].x).toBeCloseTo(a.x, 9)
      expect(ab[64].y).toBeCloseTo(b.y, 9)
      // Moved to the centre, every point of the side lies on the straight line towards b.
      const w = toCentre(a, b)
      for (const p of ab.slice(1)) {
        const m = toCentre(a, p)
        expect(Math.abs(m.x * w.y - m.y * w.x)).toBeLessThan(1e-9)
        expect(Math.hypot(p.x, p.y)).toBeLessThan(1)
      }
      // The first step along each side leaves a at the angle cornerAngle reports.
      const ac = side('hyperbolic', a, c, 2000)
      const [u, v] = [{ x: ab[1].x - a.x, y: ab[1].y - a.y }, { x: ac[1].x - a.x, y: ac[1].y - a.y }]
      const drawn = Math.atan2(Math.abs(u.x * v.y - u.y * v.x), u.x * v.x + u.y * v.y)
      expect(drawn).toBeCloseTo(cornerAngle('hyperbolic', a, b, c), 1)
    }
  })
})

describe('sphere', () => {
  it('gives the octant triangle three right angles: 270°', () => {
    const t: Triangle = [{ x: 1, y: 0 }, { x: 0, y: -1 }, { x: 0, y: 0 }]
    for (const angle of angles('sphere', t)) expect(angle).toBeCloseTo(90, 9)
  })

  it('exceeds 180° by the area (Girard), checked against the solid-angle formula', () => {
    for (const t of TRIANGLES) {
      const [A, B, C] = t.map(lift)
      const cross = [B[1] * C[2] - B[2] * C[1], B[2] * C[0] - B[0] * C[2], B[0] * C[1] - B[1] * C[0]]
      const triple = Math.abs(A[0] * cross[0] + A[1] * cross[1] + A[2] * cross[2])
      const dot = (u: number[], v: number[]) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
      const area = 2 * Math.atan2(triple, 1 + dot(A, B) + dot(B, C) + dot(C, A))
      expect(sum(t, 'sphere') - 180).toBeCloseTo((area * 180) / Math.PI, 8)
      expect(sum(t, 'sphere')).toBeGreaterThan(180)
    }
  })

  it('draws each side along a great circle', () => {
    const [a, b] = [{ x: -0.6, y: 0.3 }, { x: 0.5, y: -0.4 }]
    const [A, B] = [lift(a), lift(b)]
    const normal = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]
    for (const p of side('sphere', a, b)) {
      const P = lift(p)
      expect(Math.abs(P[0] * normal[0] + P[1] * normal[1] + P[2] * normal[2])).toBeLessThan(1e-9)
    }
  })
})

describe('readout', () => {
  it('rounds to whole degrees that add up to the rounded total', () => {
    expect(roundToTotal([59.6, 60.2, 60.2])).toEqual({ parts: [60, 60, 60], total: 180 })
    expect(roundToTotal([60.4, 60.4, 59.2])).toEqual({ parts: [61, 60, 59], total: 180 })
    for (const t of TRIANGLES) {
      for (const s of ['flat', 'hyperbolic', 'sphere'] as const) {
        const exact = angles(s, t)
        const { parts, total } = roundToTotal(exact)
        expect(parts.reduce((x, y) => x + y, 0)).toBe(total)
        parts.forEach((p, i) => expect(Math.abs(p - exact[i])).toBeLessThan(1))
      }
    }
  })

  it('compares the total with 180°', () => {
    expect(readTriangle('flat', PRESETS.flat[0]).verdict).toBe('exactly 180°')
    const h = readTriangle('hyperbolic', PRESETS.hyperbolic[0])
    expect(h.verdict).toBe(`${180 - h.total}° less than 180°`)
    const s = readTriangle('sphere', PRESETS.sphere[0])
    expect(s.verdict).toBe(`${s.total - 180}° more than 180°`)
  })

  it('refuses a move that brings two corners together or puts all three on one line', () => {
    const t: Triangle = [{ x: -0.5, y: 0.3 }, { x: 0, y: -0.4 }, { x: 0.5, y: 0.3 }]
    for (const s of ['flat', 'hyperbolic', 'sphere'] as const) {
      // Onto another corner.
      expect(tryMove(s, t, 1, { x: 0.45, y: 0.3 })).toBeNull()
      // Onto the line (or geodesic) through the other two: the middle of the far side.
      const middle = side(s, t[0], t[2], 2)[1]
      expect(tryMove(s, t, 1, middle)).toBeNull()
      // An ordinary move is fine and keeps the other corners.
      const moved = tryMove(s, t, 1, { x: 0.1, y: -0.3 })
      expect(moved?.[1]).toEqual({ x: 0.1, y: -0.3 })
      expect(moved?.[0]).toBe(t[0])
    }
    // Every starting triangle is a proper one.
    for (const s of ['flat', 'hyperbolic', 'sphere'] as const) for (const p of PRESETS[s]) expect(Math.max(...angles(s, p))).toBeLessThan(MAX_ANGLE)
  })

  it('keeps points on the surface', () => {
    const far: Point = { x: 3, y: 4 }
    expect(clampToSurface('flat', far)).toEqual({ x: 0.9, y: 0.9 })
    const p = clampToSurface('hyperbolic', far)
    expect(Math.hypot(p.x, p.y)).toBeCloseTo(0.93, 9)
  })
})
