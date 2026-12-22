import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExplorable } from '../index'
import { CoordinatePlot } from './CoordinatePlot'
import { FIGURE_FRAME, INTERACTIVE_FRAME, figurePercent } from './frame'
import { readCoordinatePlotParams, validateCoordinatePlot } from './validate'

describe('validateCoordinatePlot', () => {
  it('accepts every family, with optional showArea, coefficients and area', () => {
    for (const family of ['line', 'parabola', 'circle', 'cubic']) expect(validateCoordinatePlot({ family })).toBeNull()
    expect(validateCoordinatePlot({ family: 'parabola', showArea: true, coefficients: [1, 0, -2], area: [-1, 2] })).toBeNull()
  })

  it('rejects bad params', () => {
    expect(validateCoordinatePlot({})).toMatch(/family must be/)
    expect(validateCoordinatePlot({ family: 'sine' })).toMatch(/family must be/)
    expect(validateCoordinatePlot({ family: 'line', showArea: 'yes' })).toMatch(/showArea/)
    expect(validateCoordinatePlot({ family: 'line', coefficients: [1] })).toMatch(/2 numbers \(m, c\)/)
    expect(validateCoordinatePlot({ family: 'parabola', coefficients: [9, 0, 0] })).toMatch(/a must be from -2 to 2/)
    expect(validateCoordinatePlot({ family: 'parabola', coefficients: [0.3, 0, 0] })).toMatch(/multiple of 0.25/)
    expect(validateCoordinatePlot({ family: 'circle', coefficients: [0, 0, 0] })).toMatch(/r must be/)
    expect(validateCoordinatePlot({ family: 'line', area: [2, 1] })).toMatch(/area must/)
    expect(validateCoordinatePlot({ family: 'line', area: [0, 6] })).toMatch(/area must/)
    expect(validateCoordinatePlot({ family: 'line', area: [0, 1.2] })).toMatch(/area must/)
  })

  it('is registered', () => {
    expect(getExplorable('coordinate-plot').component).toBe(CoordinatePlot)
    expect(getExplorable('coordinate-plot').validate({ family: 'line' })).toBeNull()
  })

  it('falls back to a parabola for bad params', () => {
    expect(readCoordinatePlotParams({ family: 'nope' })).toEqual({
      family: 'parabola',
      showArea: false,
      coefficients: [1, 0, 0],
      area: [0, 2],
    })
  })
})

describe('the figure window', () => {
  it('fills the 3:2 frame with x from −7.5 to 7.5 and y from −5 to 5', () => {
    expect(FIGURE_FRAME.width / FIGURE_FRAME.height).toBe(1.5)
    expect(2 * FIGURE_FRAME.xMax * FIGURE_FRAME.unit).toBe(FIGURE_FRAME.width)
    expect(2 * FIGURE_FRAME.yMax * FIGURE_FRAME.unit).toBe(FIGURE_FRAME.height)
    expect(figurePercent(0, 0)).toEqual({ x: 50, y: 50 })
    expect(figurePercent(-7.5, 5)).toEqual({ x: 0, y: 0 })
    const p = figurePercent(-4, -2)
    expect(p.x).toBeCloseTo(23.33, 2)
    expect(p.y).toBeCloseTo(70, 6)
  })

  it('letters a figure at 11px or more on a phone', () => {
    // A 390px phone shows the figure 358px wide (the card's 16px padding each side).
    const px = (units: number) => (units * 358) / FIGURE_FRAME.width
    for (const size of Object.values(FIGURE_FRAME.text)) expect(px(size)).toBeGreaterThanOrEqual(11)
  })

  it('keeps the interactive grid as it was, −5 to 5 in a square', () => {
    expect(INTERACTIVE_FRAME).toMatchObject({ width: 400, height: 400, xMax: 5, yMax: 5 })
  })
})

describe('CoordinatePlot', () => {
  afterEach(cleanup)

  it('draws a figure edge to edge in the wider window, with tick labels sized for a phone', () => {
    const { container } = render(<CoordinatePlot mode="figure" params={{ family: 'circle', coefficients: [0, 0, 2] }} />)
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 600 400')
    const paper = container.querySelector('.coordinate-plot__paper')
    expect([paper?.getAttribute('x'), paper?.getAttribute('width'), paper?.getAttribute('height')]).toEqual(['0', '600', '400'])
    const ticks = [...container.querySelectorAll('.coordinate-plot__tick-labels text')].map((t) => t.textContent)
    expect(ticks).toEqual(['−6', '−4', '−2', '2', '4', '6', '−4', '−2', '2', '4'])
    expect((container.querySelector('.coordinate-plot__tick-labels') as SVGElement).style.fontSize).toBe('20px')
    // The circle of radius 2 is 2 grid units across each way: 80 SVG units at 40 a unit.
    expect(container.querySelector('circle.coordinate-plot__curve')?.getAttribute('r')).toBe('80')
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('from x = −7.5 to 7.5 and y = −5 to 5')
  })

  it('keeps the interactive grid square, from −5 to 5', () => {
    const { container } = render(<CoordinatePlot mode="interactive" params={{ family: 'line' }} />)
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 400 400')
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('on a grid from −5 to 5')
  })

  it('draws the curve and its equation as a figure, with no controls', () => {
    render(<CoordinatePlot mode="figure" params={{ family: 'parabola', showArea: true }} />)
    const label = screen.getByRole('img').getAttribute('aria-label')
    expect(label).toContain('y = x²')
    expect(label).toContain('Area from x = 0 to x = 2 ≈ 2.67')
    expect(screen.queryByRole('slider')).toBeNull()
  })

  it('moves the curve with its sliders and announces the equation, calling onInteract once', () => {
    const onInteract = vi.fn()
    render(<CoordinatePlot mode="interactive" params={{ family: 'line' }} onInteract={onInteract} />)
    const [m, c] = screen.getAllByRole('slider')
    expect(screen.getByText('y = x + 1')).toBeTruthy()
    fireEvent.change(m, { target: { value: '-2' } })
    fireEvent.change(c, { target: { value: '3' } })
    expect(screen.getByText('y = −2x + 3').closest('[aria-live="polite"]')).toBeTruthy()
    expect(m.getAttribute('aria-valuetext')).toBe('−2')
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('shades and measures the area, signed, and moves its end', () => {
    render(<CoordinatePlot mode="interactive" params={{ family: 'cubic', showArea: true, area: [0, 1] }} />)
    // y = x³ − 3x from 0 to 1: −5/4, all of it below the axis
    expect(screen.getByText(/Area from x = 0 to x = 1 = −1.25/)).toBeTruthy()
    expect(screen.getByText(/count as negative/)).toBeTruthy()
    const end = screen.getAllByRole('slider').at(-1) as HTMLElement
    fireEvent.change(end, { target: { value: '2' } })
    // from 0 to 2: 4 − 6 = −2
    expect(screen.getByText(/Area from x = 0 to x = 2 = −2/)).toBeTruthy()
  })

  it('starts again from the new params when they change', () => {
    const { rerender } = render(<CoordinatePlot mode="figure" params={{ family: 'line' }} />)
    rerender(<CoordinatePlot mode="figure" params={{ family: 'circle' }} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('x² + y² = 9')
  })

  it('gives a circle the area πr²', () => {
    render(<CoordinatePlot mode="interactive" params={{ family: 'circle', showArea: true }} />)
    expect(screen.getByText('x² + y² = 9')).toBeTruthy()
    expect(screen.getByText('Area inside: π × 3² ≈ 28.27')).toBeTruthy()
    const r = screen.getAllByRole('slider')[2]
    fireEvent.change(r, { target: { value: '2' } })
    expect(screen.getByText('Area inside: π × 2² ≈ 12.57')).toBeTruthy()
    // no slider for the area's end on a circle
    expect(screen.getAllByRole('slider')).toHaveLength(3)
  })
})
