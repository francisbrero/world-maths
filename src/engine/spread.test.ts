import { describe, expect, it } from 'vitest'
import { spreadPins, type Point } from './spread'

/** The nearest two points' distance. */
function nearest(points: Point[]): number {
  let min = Infinity
  points.forEach((a, i) => points.slice(i + 1).forEach((b) => (min = Math.min(min, Math.hypot(a.x - b.x, a.y - b.y)))))
  return min
}

describe('spreadPins', () => {
  it("leaves points far enough apart where they are", () => {
    const points = [
      { x: 10, y: 10 },
      { x: 50, y: 10 },
      { x: 30, y: 60 },
    ]
    expect(spreadPins(points, 25, 100, 100)).toEqual(points)
  })

  it('pushes two close points apart along the line between them, each by half', () => {
    const [a, b] = spreadPins(
      [
        { x: 100, y: 50 },
        { x: 110, y: 50 },
      ],
      25,
      400,
      200,
    )
    expect(b.x - a.x).toBeGreaterThanOrEqual(25)
    expect(b.x - a.x).toBeLessThan(25.1)
    expect(a.y).toBe(50)
    expect(b.y).toBe(50)
    expect((a.x + b.x) / 2).toBeCloseTo(105)
  })

  it('splits two points on the same spot', () => {
    const spread = spreadPins(
      [
        { x: 100, y: 50 },
        { x: 100, y: 50 },
      ],
      25,
      400,
      200,
    )
    expect(nearest(spread)).toBeGreaterThanOrEqual(25)
  })

  it('clears every pair in a tight cluster and keeps it inside the map', () => {
    const points = [
      { x: 100, y: 60 },
      { x: 104, y: 62 },
      { x: 98, y: 70 },
      { x: 110, y: 58 },
      { x: 106, y: 66 },
    ]
    const spread = spreadPins(points, 25, 324, 169)
    expect(nearest(spread)).toBeGreaterThanOrEqual(25)
    for (const p of spread) {
      expect(p.x).toBeGreaterThanOrEqual(0)
      expect(p.x).toBeLessThanOrEqual(324)
      expect(p.y).toBeGreaterThanOrEqual(0)
      expect(p.y).toBeLessThanOrEqual(169)
    }
  })

  it('keeps a pushed point inside the map at its edge', () => {
    const spread = spreadPins(
      [
        { x: 2, y: 50 },
        { x: 8, y: 50 },
      ],
      25,
      400,
      200,
    )
    expect(spread[0].x).toBeGreaterThanOrEqual(12.5)
    expect(nearest(spread)).toBeGreaterThanOrEqual(25)
  })
})
