import { describe, expect, it } from 'vitest'
import { apply, defaultExample, equation, labelStep, sentence, signed, tickLabels, words } from './signed'
import { validateSignedNumbers } from './validate'

describe('signed arithmetic', () => {
  it('follows the rules for fortunes, debts and zero', () => {
    expect(apply(3, 'add', -5)).toBe(-2) // a fortune and a larger debt make a debt
    expect(apply(-3, 'add', 3)).toBe(0) // a fortune and an equal debt make zero
    expect(apply(0, 'subtract', -2)).toBe(2) // a debt taken from zero is a fortune
    expect(apply(0, 'subtract', 2)).toBe(-2) // a fortune taken from zero is a debt
    expect(apply(-2, 'subtract', -5)).toBe(3)
    expect(apply(-3, 'multiply', -2)).toBe(6) // debt times debt is a fortune
    expect(apply(3, 'multiply', -2)).toBe(-6) // fortune times debt is a debt
    expect(apply(-3, 'multiply', 2)).toBe(-6)
    expect(Object.is(apply(-3, 'multiply', 0), 0)).toBe(true) // zero, never "−0"
  })

  it('writes the sum with true minus signs and brackets round a negative', () => {
    expect(equation({ start: 3, operation: 'subtract', amount: -2 })).toBe('3 \u2212 (\u22122) = 5')
    expect(equation({ start: -3, operation: 'multiply', amount: -2 })).toBe('\u22123 × (\u22122) = 6')
    expect(equation({ start: 0, operation: 'add', amount: 4 }, false)).toBe('0 + 4')
    expect(signed(-7)).toBe('\u22127')
  })

  it('says it in words', () => {
    expect(words(0)).toBe('zero')
    expect(words(3)).toBe('a fortune of 3')
    expect(words(-2)).toBe('a debt of 2')
    expect(sentence({ start: -2, operation: 'subtract', amount: -5 })).toBe('A debt of 2 minus a debt of 5 makes a fortune of 3.')
    expect(sentence({ start: 0, operation: 'multiply', amount: -4 })).toBe('Zero times a debt of 4 makes zero.')
  })

  it('draws a default figure that crosses zero and stays on the line', () => {
    for (const range of [
      [-1, 1],
      [-5, 5],
      [-10, 3],
      [-2, 20],
    ] as [number, number][]) {
      const example = defaultExample(range)
      const end = apply(example.start, example.operation, example.amount)
      expect(example.start).toBeGreaterThan(0)
      expect(end).toBeLessThan(0)
      expect(end).toBeGreaterThanOrEqual(range[0])
      expect(example.start).toBeLessThanOrEqual(range[1])
    }
  })

  it('labels about ten ticks at most', () => {
    expect(labelStep(-5, 5)).toBe(1)
    expect(labelStep(-10, 10)).toBe(2)
    expect(labelStep(-20, 20)).toBe(5)
  })

  it('never puts two labels too close, keeps the ends and zero, and leaves room for the marker', () => {
    for (const [min, max] of [
      [-16, 16],
      [-10, 10],
      [-1, 1],
      [-3, 37],
      [-20, 20],
    ]) {
      const unit = 280 / (max - min)
      for (const value of [min, 0, max, Math.round((min + max) / 2)]) {
        const labels = tickLabels(min, max, labelStep(min, max), unit, value)
        for (let i = 1; i < labels.length; i++) expect((labels[i] - labels[i - 1]) * unit).toBeGreaterThanOrEqual(16)
        expect(labels.every((t) => Math.abs(t - value) * unit >= 20)).toBe(true)
        if (Math.abs(min - value) * unit >= 20) expect(labels).toContain(min)
        if (Math.abs(value) * unit >= 20) expect(labels).toContain(0)
      }
    }
    expect(tickLabels(-16, 16, 5, 280 / 32, 3)).toEqual([-16, -10, -5, 0, 10, 16])
  })
})

describe('validateSignedNumbers', () => {
  it('accepts a range around zero, with or without options', () => {
    expect(validateSignedNumbers({ range: [-10, 10] })).toBeNull()
    expect(validateSignedNumbers({ range: [-3, 8], operations: ['multiply'], start: 2 })).toBeNull()
    expect(validateSignedNumbers({ range: [-5, 5], example: { start: 2, operation: 'subtract', amount: 4 } })).toBeNull()
  })

  it.each([
    ['no range', {}],
    ['a range that misses zero', { range: [1, 10] }],
    ['a range with fractions', { range: [-1.5, 2] }],
    ['a range too wide', { range: [-30, 30] }],
    ['an unknown operation', { range: [-5, 5], operations: ['divide'] }],
    ['no operations', { range: [-5, 5], operations: [] }],
    ['a repeated operation', { range: [-5, 5], operations: ['add', 'add'] }],
    ['a start off the line', { range: [-5, 5], start: 6 }],
    ['multiply only from zero', { range: [-5, 5], operations: ['multiply'], start: 0 }],
    ['an example that lands off the line', { range: [-5, 5], example: { start: 4, operation: 'multiply', amount: -2 } }],
    ['a malformed example', { range: [-5, 5], example: { start: 1 } }],
  ])('rejects %s', (_, params) => {
    expect(validateSignedNumbers(params as Record<string, unknown>)).toMatch(/^signed-numbers: /)
  })
})
