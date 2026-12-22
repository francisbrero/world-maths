import { describe, expect, it } from 'vitest'
import { formatValue, multiply, nearestIndex, pickLabels, rulerTicks, rulerValues } from './math'

describe('rulerValues', () => {
  it('lists the two-figure numbers from 1 to 10', () => {
    const v = rulerValues(10)
    expect(v).toHaveLength(91)
    expect(v.slice(0, 3)).toEqual([1, 1.1, 1.2])
    expect(v.slice(-2)).toEqual([9.9, 10])
  })

  it('goes on past 10 in whole numbers', () => {
    const v = rulerValues(100)
    expect(v).toHaveLength(181)
    expect(v.slice(89, 93)).toEqual([9.9, 10, 11, 12])
    expect(v.at(-1)).toBe(100)
  })

  it('ends on a max that is not a two-figure number', () => {
    expect(rulerValues(2.25).slice(-2)).toEqual([2.2, 2.25])
  })
})

describe('multiply', () => {
  it('multiplies without floating-point dust', () => {
    expect(multiply(1.1, 1.1)).toBe(1.21)
    expect(multiply(2, 3)).toBe(6)
    expect(multiply(9.9, 9.9)).toBe(98.01)
    expect(formatValue(multiply(0.1 * 3, 10))).toBe('3')
  })

  it('adds lengths: log a + log b = log ab for every pair on a 1 to 10 ruler', () => {
    const values = rulerValues(10)
    for (const a of values) {
      for (const b of values) {
        expect(Math.log10(a) + Math.log10(b)).toBeCloseTo(Math.log10(multiply(a, b)), 12)
      }
    }
  })
})

describe('nearestIndex', () => {
  it('snaps to the nearest value on a log scale', () => {
    const v = rulerValues(10)
    expect(v[nearestIndex(v, 2)]).toBe(2)
    expect(v[nearestIndex(v, 2.04)]).toBe(2)
    expect(v[nearestIndex(v, 2.06)]).toBe(2.1)
    expect(v[nearestIndex(v, 50)]).toBe(10)
  })
})

describe('rulerTicks', () => {
  it('puts a tick on 1 to 9 times each power of ten', () => {
    const ticks = rulerTicks(100, false)
    expect(ticks.map((t) => t.value)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100])
    expect(ticks.filter((t) => t.size === 'decade').map((t) => t.value)).toEqual([1, 10, 100])
  })

  it('adds the halves when asked', () => {
    expect(rulerTicks(10, true).filter((t) => t.size === 'minor').map((t) => t.value)).toEqual([
      1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5,
    ])
  })
})

describe('pickLabels', () => {
  it('labels every tick when there is room', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    expect(pickLabels(values, (v) => Math.log10(v) * 1000, 15)).toEqual(values)
  })

  it('makes room for the last label when it is pulled inside the ruler end', () => {
    const values = [1, 1000, 2000, 3000, 10000]
    const pos = (v: number) => Math.log10(v) * 100
    expect(pickLabels(values, pos, 15)).toContain(3000)
    expect(pickLabels(values, pos, 15, 407)).not.toContain(3000)
  })

  it('keeps the powers of ten and drops crowded labels without overlap', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
    const pos = (v: number) => Math.log10(v) * 120
    const labels = pickLabels(values, pos, 15)
    expect(labels).toEqual(expect.arrayContaining([1, 5, 10, 50, 100]))
    expect(labels).not.toContain(9)
    for (let i = 1; i < labels.length; i++) {
      const w = (v: number) => String(v).length * 9
      expect(pos(labels[i]) - pos(labels[i - 1])).toBeGreaterThanOrEqual((w(labels[i]) + w(labels[i - 1])) / 2)
    }
  })
})
