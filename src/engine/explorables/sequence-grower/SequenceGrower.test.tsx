import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExplorable } from '../index'
import { SequenceGrower } from './SequenceGrower'

afterEach(cleanup)

const title = () => document.querySelector('.sequence-grower__title')?.textContent
const chips = () => screen.getAllByRole('listitem').map((item) => item.textContent)

const step = async (times: number) => {
  const user = userEvent.setup()
  for (let i = 0; i < times; i++) await user.click(screen.getByRole('button', { name: 'Next term' }))
  return user
}

describe('SequenceGrower', () => {
  it('is registered as sequence-grower', () => {
    expect(getExplorable('sequence-grower').component).toBe(SequenceGrower)
  })

  it('steps forward and back through the terms', async () => {
    const onInteract = vi.fn()
    render(<SequenceGrower params={{ sequence: 'fibonacci', terms: 6 }} mode="interactive" onInteract={onInteract} />)
    expect(title()).toBe('Term 1: 1')
    expect(screen.getByRole('button', { name: 'Back' })).toHaveProperty('disabled', true)
    const user = await step(5)
    expect(title()).toBe('Term 6: 3 + 5 = 8')
    expect(chips()).toEqual(['1', '1', '2', '3', '5', '8'])
    expect(screen.getByRole('button', { name: 'Next term' })).toHaveProperty('disabled', true)
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe('Squares with sides 1, 1, 2, 3, 5, 8, laid in a spiral')
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(title()).toBe('Term 5: 2 + 3 = 5')
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('grows the triangle a row at a time', async () => {
    render(<SequenceGrower params={{ sequence: 'pascal', terms: 8 }} mode="interactive" />)
    await step(4)
    expect(title()).toBe('Row 4 adds up to 16')
    expect(chips()).toEqual(['1', '4', '6', '4', '1'])
    expect(document.querySelectorAll('.sequence-grower__cell[data-state="newest"]')).toHaveLength(5)
    expect(document.querySelectorAll('.sequence-grower__cell[data-state="later"]')).toHaveLength(6 + 7 + 8)
  })

  it('draws one dot diagram per partition', async () => {
    render(<SequenceGrower params={{ sequence: 'partitions', terms: 8 }} mode="interactive" />)
    await step(4)
    expect(title()).toBe('5 can be written as a sum in 7 ways')
    expect(chips()).toEqual(['1', '2', '3', '5', '7'])
    expect(document.querySelectorAll('.sequence-grower__diagram')).toHaveLength(7)
  })

  it('shows the Bernoulli numbers as exact fractions, skipping the zeros', async () => {
    render(<SequenceGrower params={{ sequence: 'bernoulli', terms: 9 }} mode="interactive" />)
    await step(7)
    expect(title()).toBe('B12 = \u2212691/2730')
    expect(chips()).toEqual(['1', '\u22121/2', '1/6', '\u22121/30', '1/42', '\u22121/30', '5/66', '\u2212691/2730'])
  })

  it('circles each new prime and strikes out the numbers passed', async () => {
    render(<SequenceGrower params={{ sequence: 'primes', terms: 25 }} mode="interactive" />)
    await step(4)
    expect(title()).toBe('Prime number 5 is 11')
    const state = (n: number) => document.querySelectorAll('.sequence-grower__number')[n - 1].getAttribute('data-state')
    expect([1, 2, 9, 10, 11, 12].map(state)).toEqual(['struck', 'prime', 'struck', 'struck', 'newest', 'later'])
    expect(document.querySelectorAll('.sequence-grower__number')).toHaveLength(100)
  })

  it('draws every term as a still figure, with no controls', () => {
    const { container } = render(<SequenceGrower params={{ sequence: 'fibonacci', terms: 7 }} mode="figure" />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    // 3:2, the figure frame's shape, so tap hotspots line up with the drawing.
    const [, , width, height] = (container.querySelector('svg')?.getAttribute('viewBox') ?? '').split(' ').map(Number)
    expect(width / height).toBeCloseTo(1.5)
    expect(container.querySelectorAll('.sequence-grower__square')).toHaveLength(7)
  })

  it('renders empty params as the placeholder in both modes', () => {
    for (const mode of ['interactive', 'figure'] as const) {
      render(<SequenceGrower params={{}} mode={mode} />)
      expect(screen.getByRole('img', { name: 'Interactive coming soon' })).toBeTruthy()
      cleanup()
    }
  })

  it('falls back to the placeholder for bad params', () => {
    render(<SequenceGrower params={{ sequence: 'squares', terms: 3 }} mode="figure" />)
    expect(screen.getByRole('img', { name: 'Interactive coming soon' })).toBeTruthy()
  })
})
