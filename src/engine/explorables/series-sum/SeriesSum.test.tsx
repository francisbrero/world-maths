import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExplorable } from '../index'
import { SeriesSum } from './SeriesSum'

afterEach(cleanup)

/** The readout as label → value. */
const readout = () =>
  Object.fromEntries(
    [...document.querySelectorAll('.series-sum__readout > div')].map((row) => [
      row.querySelector('dt')?.textContent,
      row.querySelector('dd')?.textContent,
    ]),
  )

describe('SeriesSum', () => {
  it('is registered as series-sum', () => {
    expect(getExplorable('series-sum').component).toBe(SeriesSum)
  })

  it('adds terms one at a time or many at once with the slider', async () => {
    const onInteract = vi.fn()
    const user = userEvent.setup()
    render(<SeriesSum params={{ series: 'leibniz-pi', maxTerms: 100 }} mode="interactive" onInteract={onInteract} />)
    expect(readout()).toEqual({
      'Latest term': '4',
      'Sum of 1 term': '4.0000000000',
      'Target, π': '3.1415926536',
      'Off by': '0.8584073464',
    })
    await user.click(screen.getByRole('button', { name: 'Add a term' }))
    expect(readout()['Sum of 2 terms']).toBe('2.6666666667')
    expect(readout()['Latest term']).toBe('\u2212 4/3')

    fireEvent.change(screen.getByRole('slider', { name: 'Terms added' }), { target: { value: '100' } })
    let expected = 0
    for (let k = 0; k < 100; k++) expected += (k % 2 === 0 ? 4 : -4) / (2 * k + 1)
    expect(readout()['Sum of 100 terms']).toBe(expected.toFixed(10))
    expect(readout()['Off by']).toBe(Math.abs(expected - Math.PI).toFixed(10))
    expect(readout()['Off by']).toBe('0.0099997500')
    expect(screen.getByRole('button', { name: 'Add a term' })).toHaveProperty('disabled', true)

    await user.click(screen.getByRole('button', { name: 'Start again' }))
    expect(readout()['Sum of 1 term']).toBe('4.0000000000')
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it("shows Madhava's √12 series to 12 decimals, so 21 terms read 3.14159265359…", () => {
    render(<SeriesSum params={{ series: 'madhava-pi', maxTerms: 25 }} mode="interactive" />)
    const slider = screen.getByRole('slider', { name: 'Terms added' })
    fireEvent.change(slider, { target: { value: '21' } })
    expect(readout()).toEqual({
      'Latest term': '+ √12/(41·3²⁰)',
      'Sum of 21 terms': '3.141592653596',
      'Target, π': '3.141592653590',
      'Off by': '0.000000000006',
    })
    expect(readout()['Sum of 21 terms']?.slice(0, 13)).toBe('3.14159265359')
    fireEvent.change(slider, { target: { value: '22' } })
    expect(readout()['Sum of 22 terms']).toBe('3.141592653588')
    expect(readout()['Off by']).toBe('0.000000000002')
    fireEvent.change(slider, { target: { value: '25' } })
    expect(readout()['Off by']).toBe('less than 0.000000000001')
  })

  it('names its target', () => {
    render(<SeriesSum params={{ series: 'basel', maxTerms: 50 }} mode="interactive" />)
    expect(readout()['Target, π²/6']).toBe('1.6449340668')
    expect(screen.getByText('π²/6 = 1 + 1/4 + 1/9 + 1/16 + 1/25 + …')).toBeTruthy()
  })

  it('draws a still figure of the first terms, with no controls', () => {
    const { container } = render(<SeriesSum params={{ series: 'madhava-pi', maxTerms: 30 }} mode="figure" />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.queryByRole('slider')).toBeNull()
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    // 3:2, the figure frame's shape, so tap hotspots line up with the drawing.
    const [, , width, height] = (container.querySelector('svg')?.getAttribute('viewBox') ?? '').split(' ').map(Number)
    expect(width / height).toBeCloseTo(1.5)
    expect(container.querySelector('.series-sum__path')?.getAttribute('points')?.split(' ')).toHaveLength(12)
  })

  it('renders empty params as the placeholder in both modes', () => {
    for (const mode of ['interactive', 'figure'] as const) {
      render(<SeriesSum params={{}} mode={mode} />)
      expect(screen.getByRole('img', { name: 'Interactive coming soon' })).toBeTruthy()
      cleanup()
    }
  })

  it('falls back to the placeholder for bad params', () => {
    render(<SeriesSum params={{ series: 'basel', maxTerms: 0 }} mode="interactive" />)
    expect(screen.getByRole('img', { name: 'Interactive coming soon' })).toBeTruthy()
  })
})
