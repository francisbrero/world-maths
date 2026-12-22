import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExplorable } from '../index'
import { CompleteSquare } from './CompleteSquare'
import { readCompleteSquareParams, validateCompleteSquare } from './validate'

describe('validateCompleteSquare', () => {
  it('accepts b and c, and an optional stage and accent', () => {
    expect(validateCompleteSquare({ b: 10, c: 39 })).toBeNull()
    expect(validateCompleteSquare({ b: 10, c: 39, stage: 'moved' })).toBeNull()
    expect(validateCompleteSquare({ b: 10, c: 39, accent: false })).toBeNull()
    expect(validateCompleteSquare({ b: 10, c: 39, accent: true })).toBeNull()
  })

  it('rejects missing, negative or silly params', () => {
    expect(validateCompleteSquare({ c: 39 })).toMatch(/b must be/)
    expect(validateCompleteSquare({ b: -2, c: 39 })).toMatch(/b must be/)
    expect(validateCompleteSquare({ b: 10, c: '39' })).toMatch(/c must be/)
    expect(validateCompleteSquare({ b: 10, c: 39, stage: 'end' })).toMatch(/stage/)
    expect(validateCompleteSquare({ b: 10, c: 39, accent: 'no' })).toMatch(/accent must be true or false/)
    // x² + 40x = 1: x ≈ 0.025, far too small next to the 20 by x rectangles
    expect(validateCompleteSquare({ b: 40, c: 1 })).toMatch(/too small/)
    // x² + 0.001x = 10000: rectangles 0.0005 wide next to x ≈ 100
    expect(validateCompleteSquare({ b: 0.001, c: 10000 })).toMatch(/too thin/)
    // x² + x = 0.11 has x = 0.1 exactly, the smallest allowed
    expect(validateCompleteSquare({ b: 1, c: 0.11 })).toBeNull()
  })

  it('is registered', () => {
    const def = getExplorable('complete-square')
    expect(def.component).toBe(CompleteSquare)
    expect(def.validate({ b: 10, c: 39 })).toBeNull()
  })

  it('falls back to a neutral example for bad params', () => {
    expect(readCompleteSquareParams({ b: 'x' })).toEqual({ b: 6, c: 16, stage: 'complete', accent: true })
  })

  it('reads accent, on unless it is false', () => {
    expect(readCompleteSquareParams({ b: 10, c: 39 }).accent).toBe(true)
    expect(readCompleteSquareParams({ b: 10, c: 39, accent: false }).accent).toBe(false)
  })
})

describe('CompleteSquare', () => {
  afterEach(cleanup)

  it('draws the completed square as a figure, with no controls', () => {
    render(<CompleteSquare mode="figure" params={{ b: 10, c: 39 }} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('(x + 5)² = 64, so x = 3')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('marks the corner for the accent colour by default, and plain with accent: false', () => {
    const { container, rerender } = render(<CompleteSquare mode="figure" params={{ b: 10, c: 39 }} />)
    expect(container.querySelector('[data-accent]')).toBeNull()
    rerender(<CompleteSquare mode="figure" params={{ b: 10, c: 39, accent: false }} />)
    const figure = container.querySelector('.complete-square')
    expect(figure?.getAttribute('data-accent')).toBe('false')
    // The same drawing either way: the corner and its 25 are still there, only the colours change.
    expect(container.querySelector('[data-piece="corner"]')).toBeTruthy()
    expect(container.querySelector('.complete-square__area--corner')?.textContent).toBe('25')
  })

  it('draws the stage asked for in figure mode', () => {
    render(<CompleteSquare mode="figure" params={{ b: 10, c: 39, stage: 'start' }} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('x² + 10x = 39')
  })

  it('solves step by step with the button, calling onInteract once', async () => {
    const onInteract = vi.fn()
    render(<CompleteSquare mode="interactive" params={{ b: 10, c: 39 }} onInteract={onInteract} />)
    expect(screen.getByText('x² + 10x = 39')).toBeTruthy()

    await userEvent.click(screen.getByRole('button', { name: 'Move the rectangle for me' }))
    expect(screen.getByText('x² + 5x + 5x = 39')).toBeTruthy()

    await userEvent.click(screen.getByRole('button', { name: 'Fill the corner for me' }))
    expect(screen.getByText('(x + 5)² = 64')).toBeTruthy()
    expect(screen.getByText('x = 3')).toBeTruthy()
    expect(document.querySelector('[aria-live="polite"]')?.textContent).toContain('x = 3')
    expect(onInteract).toHaveBeenCalledTimes(1)

    await userEvent.click(screen.getByRole('button', { name: 'Start again' }))
    expect(screen.getByText('x² + 10x = 39')).toBeTruthy()
  })

  it('works from the keyboard', async () => {
    render(<CompleteSquare mode="interactive" params={{ b: 10, c: 39 }} />)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard('{Enter}')
    expect(screen.getByText('x = 3')).toBeTruthy()
  })

  it('snaps a dragged piece into place, and sends a short drag back', () => {
    const onInteract = vi.fn()
    const { container } = render(<CompleteSquare mode="interactive" params={{ b: 10, c: 39 }} onInteract={onInteract} />)
    const half = container.querySelector('[data-piece="half"]') as Element

    // A short drag: the rectangle goes back beside the square.
    fireEvent.pointerDown(half, { clientX: 300, clientY: 40, pointerId: 1 })
    fireEvent.pointerMove(half, { clientX: 310, clientY: 45, pointerId: 1 })
    fireEvent.pointerUp(half, { clientX: 310, clientY: 45, pointerId: 1 })
    expect(screen.getByText('x² + 10x = 39')).toBeTruthy()
    expect(onInteract).toHaveBeenCalledTimes(1)

    // The SVG has no size in jsdom, so client pixels are SVG units here. The half starts at
    // x = 30 + 8u with its centre (30 + 10.5u, 30 + 1.5u); the slot under the square is centred
    // at (30 + 1.5u, 30 + 5.5u), u = 358 / 13.75.
    const u = 358 / 13.75
    fireEvent.pointerDown(half, { clientX: 0, clientY: 0, pointerId: 1 })
    fireEvent.pointerMove(half, { clientX: -9 * u, clientY: 4 * u, pointerId: 1 })
    fireEvent.pointerUp(half, { clientX: -9 * u, clientY: 4 * u, pointerId: 1 })
    expect(screen.getByText('x² + 5x + 5x = 39')).toBeTruthy()

    // The corner waits at (30 + 8.75u, 30 + 3.75u) and goes to (30 + 3u, 30 + 3u).
    const corner = container.querySelector('[data-piece="corner"]') as Element
    fireEvent.pointerDown(corner, { clientX: 0, clientY: 0, pointerId: 1 })
    fireEvent.pointerMove(corner, { clientX: -5.75 * u, clientY: -0.75 * u, pointerId: 1 })
    fireEvent.pointerUp(corner, { clientX: -5.75 * u, clientY: -0.75 * u, pointerId: 1 })
    expect(screen.getByText('x = 3')).toBeTruthy()
  })
})
