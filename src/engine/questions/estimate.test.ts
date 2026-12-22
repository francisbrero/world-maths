import { describe, expect, it } from 'vitest'
import type { EstimateQuestion } from '../types'
import { formatValue, percentOf, rightRange, snap, startValue } from './estimate'

const q = (over: Partial<EstimateQuestion> = {}): EstimateQuestion => ({
  id: 'e',
  prompt: 'p',
  type: 'estimate',
  min: 0,
  max: 100,
  step: 1,
  answer: 20,
  tolerance: 5,
  ...over,
})

describe('snap', () => {
  it('moves a value onto the nearest step, inside the track', () => {
    expect(snap(q({ step: 5 }), 12)).toBe(10)
    expect(snap(q({ step: 5 }), 13)).toBe(15)
    expect(snap(q(), 120)).toBe(100)
    expect(snap(q(), -3)).toBe(0)
  })

  it('drops floating-point noise', () => {
    expect(snap(q({ min: 0, max: 1, step: 0.1 }), 0.1 + 0.2)).toBe(0.3)
    expect(snap(q({ min: 1.5, max: 3, step: 0.25 }), 2.26)).toBe(2.25)
  })
})

describe('startValue', () => {
  it('starts in the middle of the track', () => {
    expect(startValue(q())).toBe(50)
    expect(startValue(q({ min: 0, max: 10, step: 3, answer: 0, tolerance: 0 }))).toBe(6)
  })

  it('starts at the far end when the middle would already be right', () => {
    expect(startValue(q({ answer: 48 }))).toBe(100)
    expect(startValue(q({ answer: 52 }))).toBe(0)
    expect(startValue(q({ answer: 55, tolerance: 5 }))).toBe(0)
  })
})

describe('formatValue', () => {
  it('shows the step\'s decimals', () => {
    expect(formatValue(q({ step: 0.1 }), 3)).toBe('3.0')
    expect(formatValue(q({ step: 0.05 }), 1.5)).toBe('1.50')
    expect(formatValue(q(), 7)).toBe('7')
    expect(formatValue(q({ max: 0.000001, step: 1e-7 }), 3e-7)).toBe('0.0000003')
  })

  it('groups thousands only on tracks that reach 10,000, so years read plainly', () => {
    expect(formatValue(q({ min: 1500, max: 1800 }), 1637)).toBe('1637')
    expect(formatValue(q({ max: 10000 }), 3600)).toBe('3,600')
    expect(formatValue(q({ min: -20000, max: 0 }), -1500)).toBe('−1,500')
  })

  it('writes a true minus sign', () => {
    expect(formatValue(q({ min: -10, max: 10 }), -3)).toBe('−3')
  })

  it('puts a space before a word unit and none before %, ° and the like', () => {
    expect(formatValue(q({ unit: 'km' }), 40)).toBe('40 km')
    expect(formatValue(q({ unit: '%' }), 40)).toBe('40%')
    expect(formatValue(q({ unit: '°' }), 180)).toBe('180°')
    expect(formatValue(q({ unit: '°C' }), 30)).toBe('30°C')
  })
})

describe('rightRange', () => {
  it('is the steps within the tolerance of the answer', () => {
    expect(rightRange(q({ answer: 40, tolerance: 5 }))).toEqual([35, 45])
    expect(rightRange(q({ answer: 40, tolerance: 4, step: 5 }))).toEqual([40, 40])
    expect(rightRange(q({ answer: 40, tolerance: 0.5 }))).toEqual([40, 40])
    expect(rightRange(q({ answer: 40, tolerance: 12, step: 5 }))).toEqual([30, 50])
  })

  it('stays inside the track', () => {
    expect(rightRange(q({ answer: 2, tolerance: 5 }))).toEqual([0, 7])
    expect(rightRange(q({ answer: 98, tolerance: 5 }))).toEqual([93, 100])
  })

  it('counts a bound that is a step despite floating-point error', () => {
    expect(rightRange(q({ min: 0, max: 1, step: 0.1, answer: 0.3, tolerance: 0.1 }))).toEqual([0.2, 0.4])
  })
})

describe('percentOf', () => {
  it('places a value along the track', () => {
    expect(percentOf(q({ min: 10, max: 20 }), 15)).toBe(50)
    expect(percentOf(q({ min: 10, max: 20 }), 10)).toBe(0)
    expect(percentOf(q({ min: 10, max: 20 }), 20)).toBe(100)
  })
})
