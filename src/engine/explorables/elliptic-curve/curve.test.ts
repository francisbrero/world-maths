import { describe, expect, it } from 'vitest'
import { addPoints, curvePaths, equationText, isSingular, onCurve, pickPair, pointText, q, rationalPoints, signChangeRoots, thirdPoint, type Point } from './curve'

const pt = (x: [number, number], y: [number, number]): Point => ({ x: q(x[0], x[1]), y: q(y[0], y[1]) })

describe('elliptic curve arithmetic', () => {
  it('doubles (3, 5) on y² = x³ − 2 to (129/100, −383/1000)', () => {
    const p = pt([3, 1], [5, 1])
    expect(onCurve(p, 0, -2)).toBe(true)
    const twice = addPoints(p, p, 0)
    expect(pointText(twice)).toBe('(129/100, −383/1000)')
    expect(onCurve(twice, 0, -2)).toBe(true)
    // and on again: 3P, still rational and still on the curve
    const thrice = addPoints(twice, p, 0)
    expect(pointText(thrice)).toBe('(164323/29241, −66234835/5000211)')
    expect(onCurve(thrice, 0, -2)).toBe(true)
  })

  it('adds by chords: on y² = x³ + 1, (0, 1) + (2, 3) = (−1, 0)', () => {
    expect(pointText(addPoints(pt([0, 1], [1, 1]), pt([2, 1], [3, 1]), 0))).toBe('(−1, 0)')
    expect(pointText(thirdPoint(pt([0, 1], [1, 1]), pt([2, 1], [3, 1]), 0))).toBe('(−1, 0)')
  })

  it('gives the point at infinity for P + (−P) and for doubling a point on the x-axis', () => {
    expect(addPoints(pt([2, 1], [3, 1]), pt([2, 1], [-3, 1]), 0)).toBeNull()
    expect(addPoints(pt([-1, 1], [0, 1]), pt([-1, 1], [0, 1]), 0)).toBeNull()
    expect(addPoints(null, pt([2, 1], [3, 1]), 0)).toEqual(pt([2, 1], [3, 1]))
  })

  it('every sum of found points lands back on the curve', () => {
    for (const [a, b] of [[-2, 1], [0, 1], [-1, 1], [1, 3], [-4, 4], [0, -2], [2, 1]]) {
      const pts = rationalPoints(a, b)
      for (const p of pts) for (const r of pts) expect(onCurve(addPoints(p, r, a), a, b)).toBe(true)
    }
  })

  it('finds the rational points with small denominators', () => {
    expect(rationalPoints(0, 1).map(pointText)).toEqual(['(−1, 0)', '(0, 1)', '(0, −1)', '(2, 3)', '(2, −3)'])
    expect(rationalPoints(0, -2).map(pointText)).toEqual(['(3, 5)', '(3, −5)'])
    // y² = x³ − x + 1 has (1/4, ±7/8) among its points
    expect(rationalPoints(-1, 1).map(pointText)).toContain('(1/4, 7/8)')
    for (const p of rationalPoints(-1, 1)) expect(onCurve(p, -1, 1)).toBe(true)
  })

  it('knows singular curves: 4a³ + 27b² = 0', () => {
    expect(isSingular(0, 0)).toBe(true)
    expect(isSingular(-3, 2)).toBe(true)
    expect(isSingular(-3, 3)).toBe(false)
  })

  it('finds real roots and draws closed and open pieces', () => {
    const roots = signChangeRoots(-1, 0, -4, 5)
    expect(roots).toHaveLength(3)
    ;[-1, 0, 1].forEach((root, i) => expect(roots[i]).toBeCloseTo(root, 9))
    // y² = x³ − x: an egg between −1 and 0, and a branch from 1 out of the view
    expect(curvePaths(-1, 0)).toHaveLength(2)
    for (const path of curvePaths(-1, 0)) for (const [x, y] of path) expect(Math.abs(y * y - (x ** 3 - x))).toBeLessThan(1e-9)
  })

  it('writes the equation and picks a pair to add', () => {
    expect(equationText(-2, 1)).toBe('y² = x³ − 2x + 1')
    expect(equationText(1, 0)).toBe('y² = x³ + x')
    expect(equationText(0, -2)).toBe('y² = x³ − 2')
    const pair = pickPair(rationalPoints(0, -2), 0)
    expect(pair && pair.map(pointText)).toEqual(['(3, 5)', '(3, 5)'])
  })
})
