import { describe, expect, it } from 'vitest'
import { constructibleUpTo, explain, factorize, isConstructible, isFermatPrime, polygonPoints, sup } from './maths'

/** Euler's totient, by counting: an independent route to the same answer. */
function phi(n: number): number {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))
  let count = 0
  for (let k = 1; k <= n; k += 1) if (gcd(k, n) === 1) count += 1
  return count
}
const powerOfTwo = (n: number) => (n & (n - 1)) === 0

describe('constructible polygons', () => {
  it('lists the constructible n up to 100', () => {
    expect(constructibleUpTo(100)).toEqual([3, 4, 5, 6, 8, 10, 12, 15, 16, 17, 20, 24, 30, 32, 34, 40, 48, 51, 60, 64, 68, 80, 85, 96])
  })

  it('agrees with "φ(n) is a power of 2" for every n from 3 to 1000', () => {
    for (let n = 3; n <= 1000; n += 1) expect(isConstructible(n), `n = ${n}`).toBe(powerOfTwo(phi(n)))
  })

  it('knows the Fermat primes below 70 000: 3, 5, 17, 257, 65537', () => {
    const found: number[] = []
    for (let p = 2; p < 70000; p += 1) if (isFermatPrime(p)) found.push(p)
    expect(found).toEqual([3, 5, 17, 257, 65537])
  })

  it('includes the 257-gon and the product of four Fermat primes, but not 3² or 7', () => {
    expect(isConstructible(257)).toBe(true)
    expect(isConstructible(3 * 5 * 17 * 257)).toBe(true)
    expect(isConstructible(9)).toBe(false)
    expect(isConstructible(7)).toBe(false)
    expect(isConstructible(2)).toBe(false)
  })

  it('factorises', () => {
    expect(factorize(360)).toEqual([
      { p: 2, e: 3 },
      { p: 3, e: 2 },
      { p: 5, e: 1 },
    ])
    expect(factorize(257)).toEqual([{ p: 257, e: 1 }])
    expect(sup(16)).toBe('¹⁶')
  })
})

describe('explain', () => {
  it('a Fermat prime', () => {
    expect(explain(17)).toEqual({ constructible: true, factors: '17 is prime', reasons: [{ ok: true, text: '17 = 2⁴ + 1, a Fermat prime.' }] })
    expect(explain(3).reasons[0].text).toBe('3 = 2¹ + 1, a Fermat prime.')
    expect(explain(257).reasons[0].text).toBe('257 = 2⁸ + 1, a Fermat prime.')
  })

  it('a prime that is not a Fermat prime', () => {
    expect(explain(7)).toEqual({
      constructible: false,
      factors: '7 is prime',
      reasons: [{ ok: false, text: '7 is not a Fermat prime: 7 − 1 = 6 is not a power of 2.' }],
    })
  })

  it('a Fermat prime used twice', () => {
    expect(explain(9)).toEqual({
      constructible: false,
      factors: '9 = 3²',
      reasons: [{ ok: false, text: '3²: the Fermat prime 3 may be used only once.' }],
    })
  })

  it('powers of 2, and factors of 2 alongside Fermat primes', () => {
    expect(explain(4).reasons).toEqual([{ ok: true, text: 'A square: two diameters at right angles.' }])
    expect(explain(16)).toMatchObject({ constructible: true, factors: '16 = 2⁴' })
    expect(explain(16).reasons[0].text).toMatch(/^A power of 2/)
    expect(explain(60)).toEqual({
      constructible: true,
      factors: '60 = 2² × 3 × 5',
      reasons: [
        { ok: true, text: '2²: halving the angles at the centre doubles the sides, so factors of 2 are free.' },
        { ok: true, text: '3 = 2¹ + 1, a Fermat prime.' },
        { ok: true, text: '5 = 2² + 1, a Fermat prime.' },
      ],
    })
  })

  it('says why for each odd factor', () => {
    const r = explain(2 * 9 * 7)
    expect(r.constructible).toBe(false)
    expect(r.factors).toBe('126 = 2 × 3² × 7')
    expect(r.reasons.map((x) => x.ok)).toEqual([true, false, false])
  })
})

describe('polygonPoints', () => {
  it('puts n equal sides on the circle, the first corner at the top', () => {
    for (const n of [3, 7, 17]) {
      const pts = polygonPoints(n, 10, 20, 5)
      expect(pts[0].x).toBeCloseTo(10, 9)
      expect(pts[0].y).toBeCloseTo(15, 9)
      const sides = pts.map((p, k) => Math.hypot(p.x - pts[(k + 1) % n].x, p.y - pts[(k + 1) % n].y))
      for (const s of sides) expect(s).toBeCloseTo(2 * 5 * Math.sin(Math.PI / n), 9)
      for (const p of pts) expect(Math.hypot(p.x - 10, p.y - 20)).toBeCloseTo(5, 9)
    }
  })
})
