import { describe, expect, it } from 'vitest'
import { SERIES, exactPartialSums, formatDecimal, formatGap, gapToLimit, partialSums } from './series'
import { validateSeriesSum } from './validate'

describe('series', () => {
  it('4 − 4/3 + 4/5 − …: sums 4, 8/3, 52/15, then within 4/(2n + 1) of π', () => {
    const sums = partialSums(SERIES['leibniz-pi'], 1000)
    expect(sums[0]).toBe(4)
    expect(sums[1]).toBeCloseTo(8 / 3, 14)
    expect(sums[2]).toBeCloseTo(52 / 15, 14)
    for (const n of [10, 100, 1000]) {
      const gap = Math.abs(sums[n - 1] - Math.PI)
      expect(gap).toBeLessThan(4 / (2 * n + 1))
      expect(gap).toBeGreaterThan(1 / (2 * n + 1))
    }
    // The sums take turns above and below π.
    expect(sums.slice(0, 20).every((s, i) => (i % 2 === 0 ? s > Math.PI : s < Math.PI))).toBe(true)
  })

  it('√12 × (1 − 1/(3·3) + …): 21 terms give 3.14159265359, Madhava\'s π to 11 decimal places', () => {
    const sums = partialSums(SERIES['madhava-pi'], 22)
    expect(sums[0]).toBeCloseTo(Math.sqrt(12), 14)
    expect(sums[1]).toBeCloseTo(Math.sqrt(12) * (1 - 1 / 9), 14)
    // The first 11 decimals, cut: S21 = 3.14159265359563…, MacTutor's "21 terms".
    const cut = (x: number) => x.toFixed(14).slice(0, 13)
    expect(cut(sums[20])).toBe('3.14159265359')
    expect(cut(sums[19])).toBe('3.14159265357')
    // Madhava's value is π rounded to 11 places.
    expect(Math.PI.toFixed(11)).toBe('3.14159265359')
    // Rounded rather than cut, S21 would show …360; 22 terms are the first within half a unit of the 11th place.
    expect(sums[20].toFixed(11)).toBe('3.14159265360')
    expect(Math.abs(sums[20] - Math.PI)).toBeGreaterThan(5e-12)
    expect(Math.abs(sums[21] - Math.PI)).toBeLessThan(5e-12)
  })

  it('shows 12 decimals for the √12 series, so its 11th place can be seen, and 10 for the others', () => {
    expect(SERIES['madhava-pi'].decimals).toBe(12)
    for (const kind of ['leibniz-pi', 'geometric-half', 'basel'] as const) expect(SERIES[kind].decimals).toBe(10)
  })

  it('1/2 + 1/4 + …: n terms leave exactly 1/2ⁿ', () => {
    const sums = partialSums(SERIES['geometric-half'], 30)
    sums.forEach((sum, i) => expect(sum).toBe(1 - 2 ** -(i + 1)))
  })

  it('1 + 1/4 + 1/9 + …: n terms leave between 1/(n + 1) and 1/n below π²/6', () => {
    const sums = partialSums(SERIES.basel, 2000)
    expect(SERIES.basel.limit).toBeCloseTo(1.6449340668, 10)
    for (const n of [1, 10, 100, 2000]) {
      const gap = SERIES.basel.limit - sums[n - 1]
      expect(gap).toBeGreaterThan(1 / (n + 1))
      expect(gap).toBeLessThan(1 / n)
    }
  })

  it('gets the gap right to the last digit shown, even after many terms', () => {
    // After 1000 terms of 4 − 4/3 + …, π − S is 0.00099999975000031… (worked out exactly), so it shows as …998.
    const leibniz = SERIES['leibniz-pi']
    const gap = gapToLimit(leibniz, exactPartialSums(leibniz, 1000)[999])
    expect(formatGap(gap)).toBe('0.0009999998')
    expect(gap).toBeCloseTo(0.00099999975000031, 15)
    // Plain double sums drift by about 2e-13 here and would show …997.
    let plain = 0
    for (let k = 0; k < 1000; k++) plain += leibniz.term(k)
    expect(formatGap(Math.abs(plain - Math.PI))).toBe('0.0009999997')
  })

  it('writes each term as it appears in the series', () => {
    expect(SERIES['madhava-pi'].termLabel(0)).toBe('√12')
    expect(SERIES['madhava-pi'].termLabel(1)).toBe('\u2212 √12/(3·3)')
    expect(SERIES['madhava-pi'].termLabel(2)).toBe('+ √12/(5·3²)')
    expect(SERIES['madhava-pi'].termLabel(10)).toBe('+ √12/(21·3¹⁰)')
    expect(SERIES['leibniz-pi'].termLabel(1)).toBe('\u2212 4/3')
    expect(SERIES['geometric-half'].termLabel(0)).toBe('1/2')
    expect(SERIES['geometric-half'].termLabel(9)).toBe('+ 1/1024')
    expect(SERIES['geometric-half'].termLabel(59)).toBe('+ 1/1152921504606846976')
    expect(SERIES.basel.termLabel(6)).toBe('+ 1/49')
  })

  it('shows ten decimals and a gap that never rounds to zero', () => {
    expect(formatDecimal(Math.PI)).toBe('3.1415926536')
    expect(formatDecimal(-0.5)).toBe('\u22120.5000000000')
    expect(formatGap(Math.PI - 3.14)).toBe('0.0015926536')
    expect(formatGap(1e-13)).toBe('less than 0.0000000001')
  })
})

describe('validateSeriesSum', () => {
  it('accepts each series and a term count from 2 to 2000', () => {
    for (const series of Object.keys(SERIES)) {
      expect(validateSeriesSum({ series, maxTerms: 2 })).toBeNull()
      expect(validateSeriesSum({ series, maxTerms: 2000 })).toBeNull()
    }
  })

  it('rejects anything else', () => {
    expect(validateSeriesSum({ series: 'harmonic', maxTerms: 10 })).toMatch(/series must be/)
    expect(validateSeriesSum({ series: 'basel', maxTerms: 1 })).toMatch(/maxTerms/)
    expect(validateSeriesSum({ series: 'basel', maxTerms: 2001 })).toMatch(/maxTerms/)
    expect(validateSeriesSum({ series: 'basel', maxTerms: 10.5 })).toMatch(/maxTerms/)
    expect(validateSeriesSum({ series: 'basel' })).toMatch(/maxTerms/)
  })
})
