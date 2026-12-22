import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { figureViewBox } from './figureViewBox'
import { explorables } from './index'
import type { ExplorableKind } from './types'

describe('figureViewBox', () => {
  it('widens a tall box to 3:2, centred', () => {
    expect(figureViewBox(0, 0, 300, 300)).toBe('-75 0 450 300')
  })

  it('heightens a wide box to 3:2, centred', () => {
    expect(figureViewBox(0, 0, 440, 196)).toBe('0 -48.67 440 293.33')
  })

  it('keeps a 3:2 box as it is', () => {
    expect(figureViewBox(10, 20, 450, 300)).toBe('10 20 450 300')
  })
})

// Figures fill the 3:2 frame of story beats and tap questions, the same way on every render.
const figures: [ExplorableKind, Record<string, unknown>][] = [
  ['polygon-squeeze', { minSides: 4, maxSides: 96, sides: 5 }],
  ['fraction-approx', { target: 'pi', maxDenominator: 120, highlight: [[22, 7]] }],
  ['unit-circle', { showTable: true, angle: 45 }],
  ['number-bases', { systems: ['roman'], start: 12 }],
]

describe('figure mode', () => {
  afterEach(cleanup)

  it.each(figures)('%s draws one 3:2 drawing with no controls, the same each time', (kind, params) => {
    const { component: Widget } = explorables[kind]!
    const { container, rerender } = render(<Widget params={params} mode="figure" />)
    const svgs = container.querySelectorAll('svg')
    expect(svgs).toHaveLength(1)
    const [, , w, h] = svgs[0].getAttribute('viewBox')!.split(' ').map(Number)
    expect(w / h).toBeCloseTo(1.5, 2)
    expect(container.querySelectorAll('button, input')).toHaveLength(0)
    const first = container.innerHTML
    rerender(<Widget params={params} mode="figure" />)
    expect(container.innerHTML).toBe(first)
  })
})
