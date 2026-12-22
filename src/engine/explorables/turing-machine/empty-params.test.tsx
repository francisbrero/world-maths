import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { getExplorable } from '../index'

// The contract: a widget never crashes a card, whatever its params. Each of
// the #67 widgets falls back to neutral defaults for missing or bad params.
const KINDS = ['diagonal-argument', 'turing-machine', 'elliptic-curve', 'fermat-search'] as const
const BAD: Record<string, unknown>[] = [
  {},
  { rows: 'x', alphabet: 7, program: 'nope', input: 5, upTo: 'B8', step: -3, a: 'one', b: null, showAddition: 'yes', view: 3, maxValue: -1, start: 'abc' },
  { rows: 1000, alphabet: 'digits', program: 'copy', input: '1111111111', upTo: 11, a: 99, b: -99, view: { x: [1e9, 2e9], y: [0, 1] }, maxValue: 1e6, start: [0, 0, 0, 99] },
  { rows: ['01', 'x'], program: 'add-one', input: '2', a: 1.5, b: 0.5, view: { x: [3, 1], y: 'y' }, maxValue: 4.5, start: [1, 2, 3] },
]

describe('#67 widgets with missing or bad params', () => {
  afterEach(cleanup)

  for (const kind of KINDS) {
    for (const mode of ['interactive', 'figure'] as const) {
      it(`${kind} renders in ${mode} mode with {} and with bad params`, () => {
        const { component: Widget } = getExplorable(kind)
        for (const params of BAD) {
          const { container, unmount } = render(<Widget params={params} mode={mode} />)
          expect(container.querySelector('svg')).toBeTruthy()
          unmount()
        }
      })
    }
  }
})
