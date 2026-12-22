import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExplorable } from '../index'
import { CoordinatePlot } from './CoordinatePlot'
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

describe('CoordinatePlot', () => {
  afterEach(cleanup)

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
