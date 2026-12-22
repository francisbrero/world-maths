import { describe, expect, it } from 'vitest'
import { dipsBelow, equalsText, evaluate, formatEquation, formatPolynomial, integral, polynomial } from './math'

describe('polynomial and evaluate', () => {
  it('puts the coefficients in order and evaluates them', () => {
    expect(polynomial('line', [2, 1])).toEqual([1, 2])
    expect(polynomial('parabola', [1, -3, 2])).toEqual([2, -3, 1])
    expect(polynomial('cubic', [1, 0, -3, 0])).toEqual([0, -3, 0, 1])
    // x² − 3x + 2 is 0 at 1 and 2
    expect(evaluate([2, -3, 1], 1)).toBe(0)
    expect(evaluate([2, -3, 1], 2)).toBe(0)
    expect(evaluate([0, -3, 0, 1], 2)).toBe(2)
  })
})

describe('integral', () => {
  it('gives the area under y = x² from 0 to 1 as 1/3, and from 0 to 2 as 8/3', () => {
    expect(integral([0, 0, 1], 0, 1)).toBeCloseTo(1 / 3, 12)
    expect(integral([0, 0, 1], 0, 2)).toBeCloseTo(8 / 3, 12)
  })

  it('gives a line the area of its trapezium', () => {
    // y = x + 1 from 0 to 2: heights 1 and 3, width 2, area 4
    expect(integral([1, 1], 0, 2)).toBe(4)
  })

  it('counts area below the axis as negative', () => {
    // y = x³ − 3x is odd: from −2 to 2 the parts cancel; from 0 to 1 it is −5/4
    expect(integral([0, -3, 0, 1], -2, 2)).toBeCloseTo(0, 12)
    expect(integral([0, -3, 0, 1], 0, 1)).toBeCloseTo(-1.25, 12)
    expect(dipsBelow([0, -3, 0, 1], 0, 1)).toBe(true)
    expect(dipsBelow([0, 0, 1], 0, 2)).toBe(false)
  })

  it('agrees with a fine Riemann sum', () => {
    const poly = [2.5, -3.5, 1.5, -0.75]
    let sum = 0
    const n = 100000
    for (let i = 0; i < n; i++) sum += evaluate(poly, -1 + (3 * (i + 0.5)) / n) * (3 / n)
    expect(integral(poly, -1, 2)).toBeCloseTo(sum, 6)
  })
})

describe('formatting', () => {
  it('writes polynomials the usual way', () => {
    expect(formatPolynomial([0, 0, 1])).toBe('x²')
    expect(formatPolynomial([-2, 0, 1])).toBe('x² − 2')
    expect(formatPolynomial([0, 1, 0, -0.5])).toBe('−0.5x³ + x')
    expect(formatPolynomial([1, -1])).toBe('−x + 1')
    expect(formatPolynomial([0, 0, 0])).toBe('0')
    expect(formatPolynomial([2.5, -3.5, 1.5, -0.75])).toBe('−0.75x³ + 1.5x² − 3.5x + 2.5')
  })

  it('writes each family as an equation', () => {
    expect(formatEquation('line', [2, -1])).toBe('y = 2x − 1')
    expect(formatEquation('parabola', [1, 0, 0])).toBe('y = x²')
    expect(formatEquation('cubic', [1, 0, -3, 0])).toBe('y = x³ − 3x')
    expect(formatEquation('circle', [0, 0, 3])).toBe('x² + y² = 9')
    expect(formatEquation('circle', [1, -2, 1.5])).toBe('(x − 1)² + (y + 2)² = 2.25')
  })

  it('says = for exact values and ≈ for rounded ones', () => {
    expect(equalsText(4)).toBe('= 4')
    expect(equalsText(8 / 3)).toBe('≈ 2.67')
    expect(equalsText(-1.25)).toBe('= −1.25')
    expect(equalsText(Math.PI * 9)).toBe('≈ 28.27')
  })
})
