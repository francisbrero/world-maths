import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { bounds, doubledFromHexagon, readParams, roundOut, settledDigits, shownBounds } from './maths'
import { PolygonSqueeze } from './PolygonSqueeze'
import { validate } from './validate'

describe('polygon-squeeze maths', () => {
  it('squeezes π between 3 10/71 and 3 1/7 at 96 sides, to the precision shown', () => {
    const { lower, upper } = bounds(96)
    expect(lower).toBeLessThan(Math.PI)
    expect(upper).toBeGreaterThan(Math.PI)
    const shown = shownBounds(96)
    expect(shown).toEqual({ lower: '3.14103', upper: '3.14272', decimals: 5 })
    expect(Number(shown.lower)).toBeGreaterThan(3 + 10 / 71)
    expect(Number(shown.upper)).toBeLessThan(3 + 1 / 7)
    expect(Number(shown.lower)).toBeLessThanOrEqual(lower)
    expect(Number(shown.upper)).toBeGreaterThanOrEqual(upper)
  })

  it('matches the doubling method from the hexagon, which never uses π', () => {
    for (let doublings = 0; doublings <= 12; doublings++) {
      const d = doubledFromHexagon(doublings)
      const t = bounds(d.sides)
      expect(d.lower).toBeCloseTo(t.lower, 12)
      expect(d.upper).toBeCloseTo(t.upper, 12)
    }
    expect(doubledFromHexagon(4).sides).toBe(96)
  })

  it('starts at the hexagon: 3 and 2√3', () => {
    expect(bounds(6).lower).toBeCloseTo(3, 14)
    expect(bounds(6).upper).toBeCloseTo(2 * Math.sqrt(3), 14)
    expect(shownBounds(6)).toMatchObject({ lower: '3.00000', upper: '3.46411' })
  })

  it('shows more decimals as the bounds close in, and they still hold', () => {
    for (const sides of [3, 6, 12, 96, 192, 3072, 12288, 24576, 100000]) {
      const { lower, upper } = bounds(sides)
      const shown = shownBounds(sides)
      // 1e-12 of slack: the hexagon's lower bound is exactly 3, computed as 2.9999999999999996.
      expect(Number(shown.lower)).toBeLessThanOrEqual(lower + 1e-12)
      expect(Number(shown.upper)).toBeGreaterThanOrEqual(upper - 1e-12)
      expect(Number(shown.lower)).toBeLessThan(Math.PI)
      expect(Number(shown.upper)).toBeGreaterThan(Math.PI)
      expect(Math.PI.toFixed(12).startsWith(settledDigits(shown.lower, shown.upper))).toBe(true)
    }
    const fine = shownBounds(24576)
    expect(settledDigits(fine.lower, fine.upper)).toBe('3.1415926')
  })

  it('rounds out, never in', () => {
    expect(roundOut(3.141031, 5, 'down')).toBe('3.14103')
    expect(roundOut(3.141031, 5, 'up')).toBe('3.14104')
    expect(roundOut(3, 5, 'up')).toBe('3.00000')
  })

  it('reads the digits both bounds agree on', () => {
    expect(settledDigits('3.14103', '3.14272')).toBe('3.14')
    expect(settledDigits('3.00000', '3.46411')).toBe('3')
    expect(settledDigits('2.59807', '5.19616')).toBe('')
  })

  it('falls back to safe params', () => {
    expect(readParams({})).toEqual({ minSides: 6, maxSides: 96, marks: [], sides: 6 })
    expect(readParams({ minSides: 3, maxSides: 96, marks: [96, 6, 200], sides: 12 })).toEqual({
      minSides: 3,
      maxSides: 96,
      marks: [6, 96],
      sides: 12,
    })
  })
})

describe('polygon-squeeze validate', () => {
  it('accepts the catalogue params', () => {
    expect(validate({ minSides: 6, maxSides: 96, marks: [6, 12, 24, 48, 96] })).toBeNull()
    expect(validate({ minSides: 6, maxSides: 24576 })).toBeNull()
  })

  it('rejects bad params', () => {
    expect(validate({})).toMatch(/minSides/)
    expect(validate({ minSides: 2, maxSides: 96 })).toMatch(/minSides/)
    expect(validate({ minSides: 6, maxSides: 6 })).toMatch(/maxSides/)
    expect(validate({ minSides: 6, maxSides: 96.5 })).toMatch(/maxSides/)
    expect(validate({ minSides: 6, maxSides: 96, marks: [192] })).toMatch(/marks/)
    expect(validate({ minSides: 6, maxSides: 96, marks: 'x' })).toMatch(/marks/)
    expect(validate({ minSides: 6, maxSides: 96, sides: 4 })).toMatch(/sides/)
  })
})

describe('PolygonSqueeze', () => {
  afterEach(cleanup)
  const params = { minSides: 6, maxSides: 96, marks: [6, 12, 24, 48, 96] }

  it('moves with the slider and calls onInteract once', () => {
    const onInteract = vi.fn()
    render(<PolygonSqueeze params={params} mode="interactive" onInteract={onInteract} />)
    const slider = screen.getByRole('slider', { name: 'Sides' })
    expect(slider.getAttribute('aria-valuetext')).toBe('6 sides')
    fireEvent.change(slider, { target: { value: '7' } })
    expect(onInteract).toHaveBeenCalledTimes(1)
    fireEvent.change(slider, { target: { value: '8' } })
    expect(onInteract).toHaveBeenCalledTimes(1)
    expect(screen.getByText('8 sides: π is between 3.06146 and 3.31371.')).toBeTruthy()
  })

  it('doubles, halves and jumps with buttons', () => {
    render(<PolygonSqueeze params={params} mode="interactive" />)
    expect((screen.getByRole('button', { name: 'Halve the sides' }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Double the sides' }))
    expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toBe('12 sides')
    fireEvent.click(screen.getByRole('button', { name: '96 sides' }))
    expect(screen.getByText('96 sides: π is between 3.14103 and 3.14272.')).toBeTruthy()
    expect(screen.getByRole('button', { name: '96 sides' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('3.14', { selector: 'mark' })).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Double the sides' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('halves only an even count', () => {
    render(<PolygonSqueeze params={{ ...params, sides: 13 }} mode="interactive" />)
    expect((screen.getByRole('button', { name: 'Halve the sides' }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Double the sides' }))
    fireEvent.click(screen.getByRole('button', { name: 'Halve the sides' }))
    expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toBe('13 sides')
  })

  it('moves on a log scale over a wide range', () => {
    render(<PolygonSqueeze params={{ minSides: 6, maxSides: 24576 }} mode="interactive" />)
    const slider = screen.getByRole('slider')
    // One arrow step from the start rounds back to 6 sides on the log scale: it still moves by one.
    fireEvent.change(slider, { target: { value: '1' } })
    expect(slider.getAttribute('aria-valuetext')).toBe('7 sides')
    const seen: number[] = []
    for (let position = 5; position <= 200; position += 5) {
      fireEvent.change(slider, { target: { value: String(position) } })
      seen.push(Number(slider.getAttribute('aria-valuetext')!.split(' ')[0]))
    }
    expect(seen).toEqual([...seen].sort((a, b) => a - b))
    fireEvent.change(slider, { target: { value: '1000' } })
    expect(slider.getAttribute('aria-valuetext')).toBe('24576 sides')
    fireEvent.change(slider, { target: { value: '500' } })
    expect(slider.getAttribute('aria-valuetext')).toBe('384 sides')
  })

  it('draws a still figure with no controls', () => {
    render(<PolygonSqueeze params={{ ...params, sides: 12 }} mode="figure" />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.queryAllByRole('slider')).toHaveLength(0)
    expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/12-sided/)
  })
})
