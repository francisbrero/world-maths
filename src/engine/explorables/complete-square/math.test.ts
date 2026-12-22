import { describe, expect, it } from 'vitest'
import { completeSquare, formatNumber, squareSteps } from './math'

describe('completeSquare', () => {
  it('solves x² + 10x = 39: half 5, corner 25, square 64, side 8, x = 3', () => {
    expect(completeSquare(10, 39)).toEqual({ half: 5, corner: 25, total: 64, side: 8, x: 3 })
  })

  it('gives a root that satisfies the equation, also when it is irrational', () => {
    for (const [b, c] of [
      [6, 16],
      [5, 20],
      [3, 7.5],
      [12, 28],
    ]) {
      const { x } = completeSquare(b, c)
      expect(x).toBeGreaterThan(0)
      expect(x * x + b * x).toBeCloseTo(c, 10)
    }
  })
})

describe('squareSteps', () => {
  it('writes out the steps for x² + 10x = 39', () => {
    expect(squareSteps(10, 39)).toEqual({
      start: 'x² + 10x = 39',
      split: 'x² + 5x + 5x = 39',
      complete: ['x² + 10x + 25 = 39 + 25', '(x + 5)² = 64', 'x + 5 = 8', 'x = 3'],
    })
  })

  it('marks a root that is not exact with ≈', () => {
    // x² + 5x = 20: (x + 2.5)² = 26.25, √26.25 = 5.1235…, x = 2.6235…
    expect(squareSteps(5, 20).complete).toEqual([
      'x² + 5x + 6.25 = 20 + 6.25',
      '(x + 2.5)² = 26.25',
      'x + 2.5 = √26.25 ≈ 5.12',
      'x ≈ 2.62',
    ])
  })

  it('writes 1x as x', () => {
    expect(squareSteps(2, 3).split).toBe('x² + x + x = 3')
    expect(squareSteps(2, 3).complete.at(-1)).toBe('x = 1')
  })
})

describe('squareSteps with quarter halves', () => {
  it('shows the corner and the square to 4 decimals instead of rounding them', () => {
    // x² + 1.5x = 2.5: half 0.75, corner 0.5625, (x + 0.75)² = 3.0625, x + 0.75 = 1.75, x = 1
    expect(squareSteps(1.5, 2.5).complete).toEqual([
      'x² + 1.5x + 0.5625 = 2.5 + 0.5625',
      '(x + 0.75)² = 3.0625',
      'x + 0.75 = 1.75',
      'x = 1',
    ])
  })
})

describe('formatNumber', () => {
  it('keeps two decimals at most and uses a true minus sign', () => {
    expect(formatNumber(6.25)).toBe('6.25')
    expect(formatNumber(2.6235)).toBe('2.62')
    expect(formatNumber(-1.5)).toBe('−1.5')
    expect(formatNumber(3)).toBe('3')
  })
})
