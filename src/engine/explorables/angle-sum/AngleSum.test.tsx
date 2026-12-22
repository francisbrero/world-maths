import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExplorable } from '../index'
import { AngleSum } from './AngleSum'
import { validateAngleSum } from './params'

afterEach(cleanup)

const corner = (letter: string) => screen.getByRole('button', { name: new RegExp(`^Corner ${letter}, \\d+°$`) })
const sumText = () => document.querySelector('.angle-sum__sum')?.textContent

describe('angle-sum params', () => {
  it('accepts a non-empty list of known surfaces', () => {
    expect(validateAngleSum({ surfaces: ['flat', 'hyperbolic'] })).toBeNull()
    expect(validateAngleSum({ surfaces: ['sphere'] })).toBeNull()
  })

  it('rejects a missing, empty, unknown or repeated surface', () => {
    expect(validateAngleSum({})).toMatch(/non-empty/)
    expect(validateAngleSum({ surfaces: [] })).toMatch(/non-empty/)
    expect(validateAngleSum({ surfaces: ['flat', 'cone'] })).toMatch(/unknown surface "cone"/)
    expect(validateAngleSum({ surfaces: ['flat', 'flat'] })).toMatch(/twice/)
  })

  it('is registered under its kind', () => {
    expect(getExplorable('angle-sum').component).toBe(AngleSum)
    expect(getExplorable('angle-sum').validate({ surfaces: ['flat'] })).toBeNull()
  })
})

describe('AngleSum, figure mode', () => {
  it('draws one still panel per surface, with no controls', () => {
    render(<AngleSum mode="figure" params={{ surfaces: ['flat', 'hyperbolic'] }} />)
    const figure = screen.getByRole('img')
    expect(figure.getAttribute('aria-label')).toMatch(/^Triangles on flat paper and on a hyperbolic disc: their angles add up to 180° and \d+°\.$/)
    expect(screen.getByText('Flat paper')).toBeTruthy()
    expect(screen.getByText('Hyperbolic disc')).toBeTruthy()
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })
})

describe('AngleSum, interactive mode', () => {
  it('announces a corner move on flat paper too, where the total never changes', async () => {
    vi.useFakeTimers()
    try {
      render(<AngleSum mode="interactive" params={{ surfaces: ['flat'] }} />)
      const live = document.querySelector('[aria-live="polite"]')!
      fireEvent.keyDown(corner('A'), { key: 'ArrowLeft' })
      await act(() => vi.advanceTimersByTimeAsync(600))
      const first = live.textContent
      expect(first).toMatch(/^Flat paper: A \d+°, B \d+°, C \d+°\. They add up to 180°, exactly 180°\.$/)
      fireEvent.keyDown(corner('A'), { key: 'ArrowLeft', shiftKey: true })
      await act(() => vi.advanceTimersByTimeAsync(600))
      expect(live.textContent).not.toBe(first)
    } finally {
      vi.useRealTimers()
    }
  })

  it('opens on the first surface with its angles adding up to 180° on flat paper', () => {
    render(<AngleSum mode="interactive" params={{ surfaces: ['flat', 'hyperbolic'] }} />)
    expect(screen.getByRole('button', { name: /Flat paper/ }).getAttribute('aria-pressed')).toBe('true')
    expect(sumText()).toMatch(/= 180°$/)
    expect(screen.getByText('exactly 180°')).toBeTruthy()
  })

  it('moves a focused corner with the arrow keys, and calls onInteract once', async () => {
    const onInteract = vi.fn()
    render(<AngleSum mode="interactive" params={{ surfaces: ['flat', 'hyperbolic'] }} onInteract={onInteract} />)
    const before = corner('A').getAttribute('aria-label')
    corner('A').focus()
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}')
    expect(corner('A').getAttribute('aria-label')).not.toBe(before)
    expect(sumText()).toMatch(/= 180°$/)
    await userEvent.click(screen.getByRole('button', { name: 'New triangle' }))
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('shows less than 180° on the hyperbolic disc and more on the sphere', async () => {
    render(<AngleSum mode="interactive" params={{ surfaces: ['flat', 'hyperbolic', 'sphere'] }} />)
    await userEvent.click(screen.getByRole('button', { name: /Hyperbolic disc/ }))
    expect(screen.getByText(/° less than 180°$/)).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: /Sphere/ }))
    expect(screen.getByText(/° more than 180°$/)).toBeTruthy()
  })

  it('keeps each surface\'s triangle when switching back', async () => {
    render(<AngleSum mode="interactive" params={{ surfaces: ['flat', 'hyperbolic'] }} />)
    await userEvent.click(screen.getByRole('button', { name: /Hyperbolic disc/ }))
    corner('B').focus()
    await userEvent.keyboard('{ArrowUp}{ArrowUp}')
    const moved = sumText()
    await userEvent.click(screen.getByRole('button', { name: /Flat paper/ }))
    await userEvent.click(screen.getByRole('button', { name: /Hyperbolic disc/ }))
    expect(sumText()).toBe(moved)
  })

  it('steps through starting triangles with "New triangle"', async () => {
    render(<AngleSum mode="interactive" params={{ surfaces: ['hyperbolic'] }} />)
    expect(screen.queryByRole('group', { name: 'Surface' })).toBeNull()
    const first = sumText()
    await userEvent.click(screen.getByRole('button', { name: 'New triangle' }))
    expect(sumText()).not.toBe(first)
  })

  it('moves the picked corner with the arrow buttons, for players who cannot drag', async () => {
    const onInteract = vi.fn()
    render(<AngleSum mode="interactive" params={{ surfaces: ['flat'] }} onInteract={onInteract} />)
    await userEvent.click(screen.getByRole('button', { name: 'Corner B' }))
    expect(screen.getByRole('button', { name: 'Corner B' }).getAttribute('aria-pressed')).toBe('true')
    const before = corner('B').getAttribute('aria-label')
    const arrows = screen.getByRole('group', { name: 'Move corner B' })
    await userEvent.click(within(arrows).getByRole('button', { name: 'Up' }))
    await userEvent.click(within(arrows).getByRole('button', { name: 'Up' }))
    expect(corner('B').getAttribute('aria-label')).not.toBe(before)
    expect(sumText()).toMatch(/= 180°$/)
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('announces the sum politely once the player pauses', async () => {
    vi.useFakeTimers()
    try {
      render(<AngleSum mode="interactive" params={{ surfaces: ['flat', 'hyperbolic'] }} />)
      const live = document.querySelector('[aria-live="polite"]')!
      expect(live.textContent).toBe('')
      fireEvent.click(screen.getByRole('button', { name: /Hyperbolic disc/ }))
      await act(() => vi.advanceTimersByTimeAsync(600))
      expect(live.textContent).toMatch(/^Hyperbolic disc: A \d+°, B \d+°, C \d+°\. They add up to \d+°, \d+° less than 180°\.$/)
    } finally {
      vi.useRealTimers()
    }
  })
})
