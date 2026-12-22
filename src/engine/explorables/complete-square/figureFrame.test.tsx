import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { getExplorable, type ExplorableKind } from '../index'

// Tap questions place hotspots as percentages of the 3:2 figure frame, so each figure must draw
// in a 3:2 viewBox that fills the frame, the same on every render.
const figures: [ExplorableKind, Record<string, unknown>][] = [
  ['complete-square', { b: 10, c: 39 }],
  ['complete-square', { b: 10, c: 39, stage: 'start' }],
  ['complete-square', { b: 5, c: 20, stage: 'moved' }],
  ['log-scale', { range: [1, 10] }],
  ['log-scale', { range: [1, 100], a: 12, b: 30 }],
  ['coordinate-plot', { family: 'cubic', showArea: true }],
  ['probability-sim', { game: 'dice-sum', dice: 3 }],
  ['probability-sim', { game: 'problem-of-points', stake: 64 }],
  ['probability-sim', { game: 'coin-runs' }],
]

describe('figure mode of the #65 widgets', () => {
  afterEach(cleanup)

  it.each(figures)('%s %j draws in a stable 3:2 viewBox', (kind, params) => {
    const { component: Widget } = getExplorable(kind)
    const { container, rerender } = render(<Widget mode="figure" params={params} />)
    const viewBox = container.querySelector('svg')?.getAttribute('viewBox') ?? ''
    const [, , w, h] = viewBox.split(' ').map(Number)
    expect(w / h).toBeCloseTo(1.5, 3)
    rerender(<Widget mode="figure" params={{ ...params }} />)
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe(viewBox)
  })
})
