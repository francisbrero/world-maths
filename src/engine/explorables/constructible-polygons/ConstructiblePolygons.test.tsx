import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExplorable } from '../index'
import { ConstructiblePolygons } from './ConstructiblePolygons'
import { figureSides, validateConstructiblePolygons } from './params'

afterEach(cleanup)

const slider = () => screen.getByRole('slider', { name: 'Sides' }) as HTMLInputElement

describe('constructible-polygons params', () => {
  it('accepts maxN from 4 to 1000 and up to 4 highlights within it', () => {
    expect(validateConstructiblePolygons({ maxN: 20 })).toBeNull()
    expect(validateConstructiblePolygons({ maxN: 300, highlight: [7, 17, 257] })).toBeNull()
    expect(validateConstructiblePolygons({ maxN: 20, highlight: [3, 4, 7], showVerdict: false })).toBeNull()
    expect(validateConstructiblePolygons({ maxN: 20, showVerdict: true })).toBeNull()
  })

  it('rejects a bad maxN or highlight', () => {
    expect(validateConstructiblePolygons({})).toMatch(/maxN/)
    expect(validateConstructiblePolygons({ maxN: 3 })).toMatch(/from 4 to 1000/)
    expect(validateConstructiblePolygons({ maxN: 12.5 })).toMatch(/maxN/)
    expect(validateConstructiblePolygons({ maxN: 1001 })).toMatch(/maxN/)
    expect(validateConstructiblePolygons({ maxN: 20, highlight: [] })).toMatch(/1 to 4/)
    expect(validateConstructiblePolygons({ maxN: 20, highlight: [3, 4, 5, 6, 7] })).toMatch(/1 to 4/)
    expect(validateConstructiblePolygons({ maxN: 20, highlight: [17, 21] })).toMatch(/highlight 21/)
    expect(validateConstructiblePolygons({ maxN: 20, highlight: [2] })).toMatch(/highlight 2/)
    expect(validateConstructiblePolygons({ maxN: 20, highlight: [7, 7] })).toMatch(/twice/)
    expect(validateConstructiblePolygons({ maxN: 20, showVerdict: 'no' })).toMatch(/showVerdict must be true or false/)
  })

  it('is registered under its kind', () => {
    expect(getExplorable('constructible-polygons').component).toBe(ConstructiblePolygons)
  })

  it('draws the highlights in the figure, or 5, 7 and 17', () => {
    expect(figureSides(30, [17, 7])).toEqual([17, 7])
    expect(figureSides(30, [])).toEqual([5, 7, 17])
    expect(figureSides(10, [])).toEqual([3, 5, 7])
    expect(figureSides(4, [])).toEqual([3, 4])
  })
})

describe('ConstructiblePolygons, figure mode', () => {
  it('draws the polygons with a verdict each, and no controls', () => {
    render(<ConstructiblePolygons mode="figure" params={{ maxN: 30 }} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      'Regular polygons with 5, 7 and 17 sides: 5 and 17 can be built with ruler and compass, 7 cannot.',
    )
    expect(screen.getAllByText('✓ constructible')).toHaveLength(2)
    expect(screen.getAllByText('✗ not constructible')).toHaveLength(1)
    expect(screen.queryByRole('slider')).toBeNull()
  })

  it('with showVerdict false, draws every polygon alike with no captions, in the same place', () => {
    const params = { maxN: 20, highlight: [3, 4, 7, 17] }
    const { container, rerender } = render(<ConstructiblePolygons mode="figure" params={params} />)
    const viewBox = container.querySelector('svg')?.getAttribute('viewBox')
    const shapes = () => [...container.querySelectorAll('.constructible__shape')].map((p) => p.getAttribute('points'))
    const placed = shapes()

    rerender(<ConstructiblePolygons mode="figure" params={{ ...params, showVerdict: false }} />)
    // Nothing says which can be built: no captions, no solid-or-dashed split, no compass marks, no telling label.
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe('Regular polygons with 3, 4, 7 and 17 sides.')
    expect(screen.queryByText(/constructible/)).toBeNull()
    expect(container.querySelectorAll('[data-constructible]')).toHaveLength(0)
    expect(container.querySelectorAll('.constructible__compass')).toHaveLength(0)
    // The polygons don't move, so hotspots work with the verdict on or off.
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe(viewBox)
    expect(shapes()).toEqual(placed)
  })
})

describe('ConstructiblePolygons, interactive mode', () => {
  it('starts at the triangle', () => {
    render(<ConstructiblePolygons mode="interactive" params={{ maxN: 20 }} />)
    expect(slider().value).toBe('3')
    expect(slider().max).toBe('20')
    expect(screen.getByText('3 sides')).toBeTruthy()
    expect(screen.getByText('Constructible')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'One side fewer' })).toHaveProperty('disabled', true)
  })

  it('steps with the buttons and says why 7 fails', async () => {
    const onInteract = vi.fn()
    render(<ConstructiblePolygons mode="interactive" params={{ maxN: 20 }} onInteract={onInteract} />)
    const more = screen.getByRole('button', { name: 'One side more' })
    for (let i = 0; i < 4; i += 1) await userEvent.click(more)
    expect(slider().value).toBe('7')
    expect(screen.getByText('Not constructible')).toBeTruthy()
    expect(screen.getByText('7 is not a Fermat prime: 7 − 1 = 6 is not a power of 2.')).toBeTruthy()
    expect(screen.getByText('3, 4, 5, 6')).toBeTruthy()
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  // The slider is a native range input, so browsers give it arrow keys, Home and End (checked in Chrome; jsdom has none).
  it('follows the slider', () => {
    render(<ConstructiblePolygons mode="interactive" params={{ maxN: 20 }} />)
    fireEvent.change(slider(), { target: { value: '15' } })
    expect(screen.getByText('15 = 3 × 5')).toBeTruthy()
    fireEvent.change(slider(), { target: { value: '17' } })
    expect(slider().value).toBe('17')
    expect(screen.getByText('17 = 2⁴ + 1, a Fermat prime.')).toBeTruthy()
    expect(slider().getAttribute('aria-valuetext')).toBe('17 sides')
  })

  it('jumps to a highlight and stops at maxN', async () => {
    render(<ConstructiblePolygons mode="interactive" params={{ maxN: 17, highlight: [9, 17] }} />)
    await userEvent.click(screen.getByRole('button', { name: '9 sides' }))
    expect(screen.getByText('3²: the Fermat prime 3 may be used only once.')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: '17 sides' }))
    expect(screen.getByRole('button', { name: '17 sides' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'One side more' })).toHaveProperty('disabled', true)
  })
})
