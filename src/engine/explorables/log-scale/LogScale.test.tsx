import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExplorable } from '../index'
import { LogScale } from './LogScale'
import { readLogScaleParams, validateLogScale } from './validate'

describe('validateLogScale', () => {
  it('accepts a range from 1, and optional a and b inside it', () => {
    expect(validateLogScale({ range: [1, 10] })).toBeNull()
    expect(validateLogScale({ range: [1, 100], a: 20, b: 3.5 })).toBeNull()
  })

  it('rejects a missing or bad range, and a or b outside it', () => {
    expect(validateLogScale({})).toMatch(/range must be/)
    expect(validateLogScale({ range: [1] })).toMatch(/range must be/)
    expect(validateLogScale({ range: [2, 10] })).toMatch(/start at 1/)
    expect(validateLogScale({ range: [1, 1] })).toMatch(/max/)
    expect(validateLogScale({ range: [1, 10], a: 12 })).toMatch(/a must be/)
    expect(validateLogScale({ range: [1, 10], b: '3' })).toMatch(/b must be/)
    expect(validateLogScale({ range: [1, 10], a: 2.25 })).toMatch(/two significant figures/)
  })

  it('is registered', () => {
    expect(getExplorable('log-scale').component).toBe(LogScale)
    expect(getExplorable('log-scale').validate({ range: [1, 10] })).toBeNull()
  })

  it('falls back to a 1 to 10 ruler for bad params', () => {
    expect(readLogScaleParams({ range: 'big' })).toEqual({ max: 10, a: 2, b: 3 })
  })
})

describe('LogScale', () => {
  afterEach(cleanup)

  it('draws 2 × 3 = 6 as a figure, with no controls', () => {
    render(<LogScale mode="figure" params={{ range: [1, 10] }} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('2 × 3 = 6')
    expect(screen.queryByRole('slider')).toBeNull()
  })

  it('multiplies with the sliders and announces the product, calling onInteract once', () => {
    const onInteract = vi.fn()
    render(<LogScale mode="interactive" params={{ range: [1, 10] }} onInteract={onInteract} />)
    const [first, second] = screen.getAllByRole('slider')
    expect(first.getAttribute('aria-valuetext')).toBe('2')

    // index 15 is 2.5, index 30 is 4
    fireEvent.change(first, { target: { value: '15' } })
    fireEvent.change(second, { target: { value: '30' } })
    expect(screen.getByText('2.5 × 4 = 10').getAttribute('aria-live')).toBe('polite')
    expect(second.getAttribute('aria-valuetext')).toBe('4')
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('says ≈ when the product is rounded', () => {
    render(<LogScale mode="interactive" params={{ range: [1, 2.25], a: 2.25, b: 2.25 }} />)
    expect(screen.getByText('2.25 × 2.25 ≈ 5.06')).toBeTruthy()
  })

  it('puts the cursor at the length of a plus the length of b', () => {
    const { container } = render(<LogScale mode="figure" params={{ range: [1, 10] }} />)
    const cursor = container.querySelector('.log-scale__hairline') as SVGElement
    // 22 units of padding, 436 units for log10(100): the cursor sits at 22 + 218 × log10(6)
    const x = Number(/translateX\(([\d.]+)px\)/.exec(cursor.style.transform)?.[1])
    expect(x).toBeCloseTo(22 + 218 * Math.log10(6), 3)
    const slide = container.querySelector('.log-scale__slide') as SVGElement
    expect(Number(/translateX\(([\d.]+)px\)/.exec(slide.style.transform)?.[1])).toBeCloseTo(218 * Math.log10(2), 3)
  })

  it('reads a product past the first ruler on the long fixed ruler', () => {
    render(<LogScale mode="interactive" params={{ range: [1, 10], a: 7, b: 8 }} />)
    expect(screen.getByText('7 × 8 = 56')).toBeTruthy()
  })

  it('moves the sliding ruler with a drag', () => {
    const onInteract = vi.fn()
    const { container } = render(<LogScale mode="interactive" params={{ range: [1, 10] }} onInteract={onInteract} />)
    const slide = container.querySelector('.log-scale__slide') as Element
    // jsdom has no layout, so pixels are SVG units: 436 units for log10(100), 218 per decade.
    // From 2, a drag of 218 × log10(2) units doubles it to 4.
    fireEvent.pointerDown(slide, { clientX: 100, pointerId: 1 })
    fireEvent.pointerMove(slide, { clientX: 100 + 218 * Math.log10(2), pointerId: 1 })
    fireEvent.pointerUp(slide, { pointerId: 1 })
    expect(screen.getByText('4 × 3 = 12')).toBeTruthy()
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('moves the cursor with a drag', () => {
    const { container } = render(<LogScale mode="interactive" params={{ range: [1, 10] }} />)
    const cursor = container.querySelector('.log-scale__cursor') as Element
    // From 3, a drag of 218 × log10(3) units makes it 9.
    fireEvent.pointerDown(cursor, { clientX: 0, pointerId: 1 })
    fireEvent.pointerMove(cursor, { clientX: 218 * Math.log10(3), pointerId: 1 })
    fireEvent.pointerUp(cursor, { pointerId: 1 })
    expect(screen.getByText('2 × 9 = 18')).toBeTruthy()
  })
})
