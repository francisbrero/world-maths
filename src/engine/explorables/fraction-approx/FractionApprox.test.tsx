import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FractionApprox } from './FractionApprox'
import { closest, formatError, fractionDigits, readParams, recordDenominators, reduced, sharedStart, truncated } from './maths'
import { validate } from './validate'

describe('fraction-approx maths', () => {
  it('finds the closest fraction for each denominator', () => {
    expect(closest(Math.PI, 7)).toMatchObject({ num: 22, den: 7 })
    expect(closest(Math.PI, 113)).toMatchObject({ num: 355, den: 113 })
    expect(closest(Math.PI, 113).error).toBeCloseTo(2.667e-7, 9)
    expect(closest(Math.SQRT2, 12)).toMatchObject({ num: 17, den: 12 })
    expect(closest(0.75, 4)).toMatchObject({ num: 3, error: 0 })
  })

  it('lists the best approximations of π: each beats every smaller denominator', () => {
    expect(recordDenominators(Math.PI, 120)).toEqual([1, 4, 5, 6, 7, 57, 64, 71, 78, 85, 92, 99, 106, 113])
    // Checked by brute force: no smaller denominator comes as close.
    for (const den of recordDenominators(Math.PI, 120)) {
      const error = closest(Math.PI, den).error
      for (let d = 1; d < den; d++) expect(closest(Math.PI, d).error).toBeGreaterThan(error)
    }
  })

  it('lists the best approximations of √2: the convergents and their in-betweens', () => {
    const fractions = recordDenominators(Math.SQRT2, 200).map((d) => `${closest(Math.SQRT2, d).num}/${d}`)
    expect(fractions).toEqual(['1/1', '3/2', '4/3', '7/5', '17/12', '24/17', '41/29', '99/70', '140/99', '239/169'])
  })

  it('keeps the sexagesimal √2 of the old tablets: 1;24,51,10 is the closest with denominator 60³', () => {
    const den = 60 ** 3
    expect(closest(Math.SQRT2, den).num).toBe(60 ** 3 + 24 * 60 ** 2 + 51 * 60 + 10)
  })

  it('stops at an exact match', () => {
    // 1/1 and 2/2 are 0.25 off, 2/3 is 0.083 off, 3/4 is exact.
    expect(recordDenominators(0.75, 50)).toEqual([1, 3, 4])
  })

  it('writes the numbers honestly', () => {
    expect(truncated(22 / 7)).toBe('3.1428571428')
    expect(fractionDigits(22, 7)).toBe('3.1428571428')
    // 13939/4437 = 3.14153707459996…: cut, never rounded up.
    expect(fractionDigits(13939, 4437)).toBe('3.1415370745')
    expect(truncated(13939 / 4437)).toBe('3.1415370745')
    expect(fractionDigits(3, 4, 3)).toBe('0.750')
    // A decimal target reads as typed, and agrees with an exact fraction.
    expect(truncated(9.2)).toBe('9.2000000000')
    expect(truncated(9.2)).toBe(fractionDigits(46, 5))
    expect(truncated(1e-8)).toBe('0.0000000100')
    expect(truncated(Math.PI)).toBe('3.1415926535')
    expect(sharedStart(truncated(355 / 113), truncated(Math.PI))).toBe('3.141592')
    expect(sharedStart('3.2500000000', '3.1415926535')).toBe('3')
    expect(formatError(closest(Math.PI, 7).error)).toBe('0.00126')
    expect(formatError(closest(Math.PI, 113).error)).toBe('2.67 × 10⁻⁷')
    expect(reduced(closest(Math.PI, 14))).toEqual({ num: 22, den: 7 })
    expect(reduced(closest(Math.PI, 7))).toBeNull()
  })

  it('falls back to safe params', () => {
    expect(readParams({})).toMatchObject({ target: 'pi', maxDenominator: 120, highlight: [], denominator: 1 })
    expect(readParams({ target: 'sqrt2', maxDenominator: 70, highlight: [[99, 70], [1, 0], 'x'] })).toMatchObject({
      highlight: [[99, 70]],
      denominator: 70,
    })
  })
})

describe('fraction-approx validate', () => {
  it('accepts the catalogue params', () => {
    expect(validate({ target: 'pi', maxDenominator: 120, highlight: [[22, 7], [355, 113]] })).toBeNull()
    expect(validate({ target: 'sqrt2', maxDenominator: 216000, highlight: [[305470, 216000]] })).toMatch(/maxDenominator/)
    expect(validate({ target: 'sqrt2', maxDenominator: 100, highlight: [[99, 70]] })).toBeNull()
    expect(validate({ target: 0.6180339887, maxDenominator: 100 })).toBeNull()
  })

  it('rejects bad params, and a highlight that is not the closest fraction', () => {
    expect(validate({ maxDenominator: 10 })).toMatch(/target/)
    expect(validate({ target: 'e', maxDenominator: 10 })).toMatch(/target/)
    expect(validate({ target: -1, maxDenominator: 10 })).toMatch(/target/)
    expect(validate({ target: 'pi', maxDenominator: 1 })).toMatch(/maxDenominator/)
    expect(validate({ target: 'pi', maxDenominator: 10, highlight: [[22, 7, 1]] })).toMatch(/pairs/)
    expect(validate({ target: 'pi', maxDenominator: 10, highlight: [[355, 113]] })).toMatch(/denominators from 1/)
    expect(validate({ target: 'pi', maxDenominator: 100, highlight: [[256, 81]] })).toBe(
      'highlight 256/81 is not the closest fraction with denominator 81: 254/81 is',
    )
    expect(validate({ target: 'pi', maxDenominator: 10, denominator: 11 })).toMatch(/denominator/)
  })
})

describe('FractionApprox', () => {
  afterEach(cleanup)
  const params = { target: 'pi', maxDenominator: 120, highlight: [[22, 7], [355, 113]] }

  it('starts on the first highlight and steps the denominator', () => {
    const onInteract = vi.fn()
    render(<FractionApprox params={params} mode="interactive" onInteract={onInteract} />)
    expect(screen.getByRole('slider', { name: 'Denominator' }).getAttribute('aria-valuetext')).toBe('7: 22/7')
    fireEvent.click(screen.getByRole('button', { name: 'Denominator up one' }))
    expect(onInteract).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: 'Denominator up one' }))
    expect(onInteract).toHaveBeenCalledTimes(1)
    expect(screen.getByText('28/9 is 3.111111…, off by 0.0305.')).toBeTruthy()
  })

  it('jumps to the next closer fraction and to a highlight', () => {
    render(<FractionApprox params={params} mode="interactive" />)
    fireEvent.click(screen.getByRole('button', { name: 'Find a closer one' }))
    expect(screen.getByText('179/57 is 3.140350…, off by 0.00124.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '355/113' }))
    expect(screen.getByText('355/113 is 3.141592…, off by 2.67 × 10⁻⁷.')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'None closer from 113 to 120' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('finds a closer fraction even after the last record', () => {
    render(<FractionApprox params={params} mode="interactive" />)
    fireEvent.change(screen.getByRole('slider'), { target: { value: '114' } })
    fireEvent.click(screen.getByRole('button', { name: 'Find a closer one' }))
    expect(screen.getByText('377/120 is 3.141666…, off by 7.40 × 10⁻⁵.')).toBeTruthy()
  })

  it('steps by one on a log scale, and a drag never bounces back', () => {
    render(<FractionApprox params={{ target: 'sqrt2', maxDenominator: 21600 }} mode="interactive" />)
    const slider = screen.getByRole('slider')
    fireEvent.change(slider, { target: { value: '1' } })
    expect(slider.getAttribute('aria-valuetext')).toBe('2: 3/2')
    const seen: number[] = []
    for (let position = 5; position <= 200; position += 5) {
      fireEvent.change(slider, { target: { value: String(position) } })
      seen.push(Number(slider.getAttribute('aria-valuetext')!.split(':')[0]))
    }
    expect(seen).toEqual([...seen].sort((a, b) => a - b))
  })

  it('shows a decimal target as typed', () => {
    render(<FractionApprox params={{ target: 9.2, maxDenominator: 10, denominator: 5 }} mode="interactive" />)
    expect(screen.getByText('46/5 is 9.200000…, off by 0, exactly.')).toBeTruthy()
    expect(screen.getAllByText('9.2000000000', { selector: 'mark' })).toHaveLength(2)
  })

  it('notes a fraction that is not in lowest terms', () => {
    render(<FractionApprox params={params} mode="interactive" />)
    fireEvent.change(screen.getByRole('slider'), { target: { value: '14' } })
    expect(screen.getByText('The same number as 22/7.')).toBeTruthy()
  })

  it('draws a still figure with no controls', () => {
    render(<FractionApprox params={params} mode="figure" />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.queryAllByRole('slider')).toHaveLength(0)
    expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/22\/7 is off by 0.00126/)
  })
})
