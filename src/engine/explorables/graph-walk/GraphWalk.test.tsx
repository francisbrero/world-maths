import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExplorable } from '../index'
import { GraphWalk } from './GraphWalk'
import { TAP_RING } from './layout'

const bridges = {
  nodes: [
    { id: 'n', x: 40, y: 12, label: 'North' },
    { id: 's', x: 40, y: 88, label: 'South' },
    { id: 'i', x: 35, y: 50, label: 'Island', labelSide: 'left' },
    { id: 'e', x: 80, y: 50, label: 'East' },
  ],
  edges: [
    ['n', 'i'],
    ['n', 'i'],
    ['s', 'i'],
    ['s', 'i'],
    ['i', 'e'],
    ['n', 'e'],
    ['s', 'e'],
  ],
  backdrop: 'konigsberg',
}

const path = {
  nodes: [
    { id: 'a', x: 10, y: 50, label: 'A' },
    { id: 'b', x: 50, y: 50, label: 'B' },
    { id: 'c', x: 90, y: 50, label: 'C' },
  ],
  edges: [
    ['a', 'b'],
    ['b', 'c'],
  ],
}

afterEach(cleanup)

const status = () => document.querySelector('.graph-walk__status')?.textContent

describe('GraphWalk', () => {
  it('is registered as graph-walk', () => {
    expect(getExplorable('graph-walk').component).toBe(GraphWalk)
    expect(getExplorable('graph-walk').validate(bridges)).toBeNull()
  })

  it('starts where the player taps, then crosses only bridges that touch where they are', async () => {
    const onInteract = vi.fn()
    const user = userEvent.setup()
    render(<GraphWalk params={bridges} mode="interactive" onInteract={onInteract} />)
    expect(status()).toBe('Pick a starting point.')
    expect(screen.getByRole('button', { name: 'Undo' })).toHaveProperty('disabled', true)

    await user.click(screen.getByRole('button', { name: 'Start at Island' }))
    expect(onInteract).toHaveBeenCalledTimes(1)
    expect(status()).toBe('At Island. 0 of 7 bridges crossed.')
    expect(screen.getByRole('button', { name: 'Bridge 6, North to East' }).getAttribute('aria-disabled')).toBe('true')

    await user.click(screen.getByRole('button', { name: 'Cross bridge 1 to North' }))
    expect(status()).toBe('At North. 1 of 7 bridges crossed.')
    expect(screen.getByRole('button', { name: 'Bridge 1, North to Island, crossed' })).toBeTruthy()

    // A bridge that doesn't touch the north bank does nothing.
    await user.click(screen.getByRole('button', { name: 'Bridge 7, South to East' }))
    expect(status()).toBe('At North. 1 of 7 bridges crossed.')

    for (const name of ['Cross bridge 6 to East', 'Cross bridge 5 to Island', 'Cross bridge 3 to South', 'Cross bridge 7 to East']) {
      await user.click(screen.getByRole('button', { name }))
    }
    expect(status()).toBe('Stuck at East: no uncrossed bridge here, 2 bridges left.')
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('shows each degree and how many are odd', () => {
    render(<GraphWalk params={bridges} mode="interactive" />)
    const badges = [...document.querySelectorAll('.graph-walk__degree')]
    expect(badges.map((badge) => badge.textContent)).toEqual(['3', '3', '5', '3'])
    expect(badges.every((badge) => badge.getAttribute('data-odd') === 'true')).toBe(true)
    expect(screen.getByText('Each badge counts the bridges at that point. Points with an odd count: 4.')).toBeTruthy()
  })

  it('works from the keyboard and keeps focus on something that can act', async () => {
    const user = userEvent.setup()
    render(<GraphWalk params={path} mode="interactive" />)
    screen.getByRole('button', { name: 'Start at A' }).focus()
    await user.keyboard('{Enter}')
    expect(status()).toBe('At A. 0 of 2 lines crossed.')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Cross line 1 to B')
    await user.keyboard(' ')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Cross line 2 to C')
    await user.keyboard('{Enter}')
    expect(status()).toBe('Every line crossed exactly once, ending at C.')
  })

  it('undoes a step and starts again', async () => {
    const user = userEvent.setup()
    render(<GraphWalk params={path} mode="interactive" />)
    await user.click(screen.getByRole('button', { name: 'Start at B' }))
    await user.click(screen.getByRole('button', { name: 'Cross line 2 to C' }))
    expect(status()).toBe('Stuck at C: no uncrossed line here, 1 line left.')
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(status()).toBe('At B. 0 of 2 lines crossed.')
    await user.click(screen.getByRole('button', { name: 'Start again' }))
    expect(status()).toBe('Pick a starting point.')
  })

  it('draws a still figure with no controls', () => {
    const { container } = render(<GraphWalk params={bridges} mode="figure" />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    // 3:2, the figure frame's shape, so tap hotspots line up with the drawing.
    const [, , width, height] = (container.querySelector('svg')?.getAttribute('viewBox') ?? '').split(' ').map(Number)
    expect(width / height).toBeCloseTo(1.5)
    expect(container.querySelectorAll('.graph-walk__edge-line')).toHaveLength(7)
    expect(container.querySelector('.graph-walk__degree')).toBeNull()
    expect(container.querySelector('.graph-walk__status')).toBeNull()
  })

  it('draws each name in a figure clear of a tap ring round its dot', () => {
    const { container } = render(<GraphWalk params={bridges} mode="figure" />)
    const label = (name: string) => {
      const text = [...container.querySelectorAll('.graph-walk__label')].find((t) => t.textContent === name)
      return { x: Number(text?.getAttribute('x')), anchor: text?.getAttribute('text-anchor') }
    }
    // The north bank has no room above it, so its name goes to the right, past the ring.
    expect(label('North').anchor).toBe('start')
    expect(label('North').x).toBeGreaterThan(40 + TAP_RING)
    // The island's labelSide is kept.
    expect(label('Island').anchor).toBe('end')
    expect(label('Island').x).toBeLessThan(35 - TAP_RING)
  })

  it('renders empty params as the placeholder in both modes', () => {
    for (const mode of ['interactive', 'figure'] as const) {
      render(<GraphWalk params={{}} mode={mode} />)
      expect(screen.getByRole('img', { name: 'Interactive coming soon' })).toBeTruthy()
      cleanup()
    }
  })

  it('falls back to the placeholder for bad params', () => {
    render(<GraphWalk params={{ nodes: [], edges: [] }} mode="interactive" />)
    expect(screen.getByRole('img', { name: 'Interactive coming soon' })).toBeTruthy()
  })
})
