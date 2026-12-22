import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { getExplorable, type ExplorableKind } from './index'

afterEach(cleanup)

// Tap questions put hotspots at percentages of a 3:2 frame, so a figure must fill it exactly.
const FIGURES: [ExplorableKind, Record<string, unknown>][] = [
  ['angle-sum', { surfaces: ['flat'] }],
  ['angle-sum', { surfaces: ['flat', 'hyperbolic'] }],
  ['angle-sum', { surfaces: ['flat', 'hyperbolic', 'sphere'] }],
  ['constructible-polygons', { maxN: 20 }],
  ['constructible-polygons', { maxN: 300, highlight: [5, 7, 17, 257] }],
  ['constructible-polygons', { maxN: 20, highlight: [17] }],
  ['symmetry-shuffle', { shape: 'triangle' }],
  ['symmetry-shuffle', { shape: 'square' }],
  ['symmetry-shuffle', { shape: 'roots-of-unity', n: 7 }],
]

describe('figure modes of angle-sum, constructible-polygons and symmetry-shuffle', () => {
  it.each(FIGURES)('%s %j draws on a 3:2 viewBox, the same on every render', (kind, params) => {
    const { component: Figure } = getExplorable(kind)
    const { container, rerender } = render(<Figure mode="figure" params={params} />)
    const svg = container.querySelector('svg')!
    const [, , w, h] = svg.getAttribute('viewBox')!.split(' ').map(Number)
    expect(w / h).toBeCloseTo(1.5, 2)
    const first = container.innerHTML
    rerender(<Figure mode="figure" params={params} />)
    expect(container.innerHTML).toBe(first)
  })
})
