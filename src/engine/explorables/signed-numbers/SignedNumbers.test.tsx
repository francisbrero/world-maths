import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExplorable } from '../index'
import { SignedNumbers } from './SignedNumbers'

afterEach(cleanup)

const M = '\u2212'
const equation = () => document.querySelector('.signed-numbers__equation')?.textContent
const sentence = () => document.querySelector('.signed-numbers__sentence')?.textContent
const setAmount = (value: number) => fireEvent.change(screen.getByRole('slider'), { target: { value: String(value) } })

describe('SignedNumbers', () => {
  it('is registered as signed-numbers', () => {
    expect(getExplorable('signed-numbers').component).toBe(SignedNumbers)
  })

  it('adds a debt, then takes a debt away, crossing zero', async () => {
    const onInteract = vi.fn()
    const user = userEvent.setup()
    render(<SignedNumbers params={{ range: [-10, 10] }} mode="interactive" onInteract={onInteract} />)
    expect(sentence()).toBe('You start with zero.')

    await user.click(screen.getByRole('button', { name: `Work out 0 + (${M}2)` }))
    expect(equation()).toBe(`0 + (${M}2) = ${M}2`)
    expect(sentence()).toBe('Zero plus a debt of 2 makes a debt of 2.')
    expect(document.querySelectorAll('.signed-numbers__token[data-kind="debt"]')).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: 'Take away' }))
    setAmount(-5)
    await user.click(screen.getByRole('button', { name: `Work out ${M}2 ${M} (${M}5)` }))
    expect(equation()).toBe(`${M}2 ${M} (${M}5) = 3`)
    expect(sentence()).toBe('A debt of 2 minus a debt of 5 makes a fortune of 3.')
    expect(document.querySelectorAll('.signed-numbers__token[data-kind="fortune"]')).toHaveLength(3)
    expect(document.querySelectorAll('.signed-numbers__token[data-kind="debt"]')).toHaveLength(0)
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('multiplies two debts into a fortune', async () => {
    const user = userEvent.setup()
    render(<SignedNumbers params={{ range: [-10, 10], start: -3 }} mode="interactive" />)
    await user.click(screen.getByRole('button', { name: 'Multiply by' }))
    expect(screen.getByRole('button', { name: 'Multiply by' }).getAttribute('aria-pressed')).toBe('true')
    await user.click(screen.getByRole('button', { name: `Work out ${M}3 × (${M}2)` }))
    expect(equation()).toBe(`${M}3 × (${M}2) = 6`)
    expect(sentence()).toBe('A debt of 3 times a debt of 2 makes a fortune of 6.')
  })

  it('starts a multiply-only line at 1, so products can move', async () => {
    const user = userEvent.setup()
    render(<SignedNumbers params={{ range: [-10, 10], operations: ['multiply'] }} mode="interactive" />)
    expect(sentence()).toBe('You start with a fortune of 1.')
    await user.click(screen.getByRole('button', { name: `Work out 1 × (${M}2)` }))
    expect(equation()).toBe(`1 × (${M}2) = ${M}2`)
    await user.click(screen.getByRole('button', { name: `Work out ${M}2 × (${M}2)` }))
    expect(equation()).toBe(`${M}2 × (${M}2) = 4`)
  })

  it('refuses a step that leaves the line, and says why', async () => {
    const user = userEvent.setup()
    render(<SignedNumbers params={{ range: [-10, 10], start: 3 }} mode="interactive" />)
    await user.click(screen.getByRole('button', { name: 'Multiply by' }))
    setAmount(10)
    expect(screen.getByRole('button', { name: 'Work out 3 × 10' })).toHaveProperty('disabled', true)
    expect(screen.getByText('The answer, 30, is off this line. Try a smaller amount.')).toBeTruthy()
  })

  it('names the amount in words for screen readers and hides the operation choice when there is one', () => {
    render(<SignedNumbers params={{ range: [-5, 5], operations: ['subtract'] }} mode="interactive" />)
    expect(screen.queryByRole('group', { name: 'Operation' })).toBeNull()
    expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toBe(`${M}2, a debt of 2`)
    expect(screen.getByLabelText(/Take away:/)).toBeTruthy()
  })

  it('draws a still figure of one hop across zero, with no controls', () => {
    const { container } = render(<SignedNumbers params={{ range: [-10, 10] }} mode="figure" />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    // 3:2, the figure frame's shape, so tap hotspots line up with the drawing.
    const [, , width, height] = (container.querySelector('svg')?.getAttribute('viewBox') ?? '').split(' ').map(Number)
    expect(width / height).toBeCloseTo(1.5)
    // The default hop: 5 + (−10) = −5.
    expect(container.querySelectorAll('.signed-numbers__token[data-kind="debt"]')).toHaveLength(5)
    expect(container.querySelector('.signed-numbers__marker text')?.textContent).toBe(`${M}5`)
    expect(container.querySelector('.signed-numbers__hop')).toBeTruthy()
  })

  it.each([
    [{ start: -3, operation: 'multiply', amount: 2 }, `${M}3 × 2 = ${M}6`],
    [{ start: -3, operation: 'multiply', amount: -2 }, `${M}3 × (${M}2) = 6`],
    [{ start: 0, operation: 'subtract', amount: -4 }, `0 ${M} (${M}4) = 4`],
    [{ start: 2, operation: 'add', amount: -5 }, `2 + (${M}5) = ${M}3`],
  ])('writes the figure example %j as a caption over the line', (example, caption) => {
    const { container } = render(<SignedNumbers params={{ range: [-8, 8], example }} mode="figure" />)
    expect(container.querySelector('.signed-numbers__caption')?.textContent).toBe(caption)
  })

  it('captions the default example too', () => {
    const { container } = render(<SignedNumbers params={{ range: [-10, 10] }} mode="figure" />)
    expect(container.querySelector('.signed-numbers__caption')?.textContent).toBe(`5 + (${M}10) = ${M}5`)
  })

  it('renders empty params as the placeholder in both modes', () => {
    for (const mode of ['interactive', 'figure'] as const) {
      render(<SignedNumbers params={{}} mode={mode} />)
      expect(screen.getByRole('img', { name: 'Interactive coming soon' })).toBeTruthy()
      cleanup()
    }
  })

  it('falls back to the placeholder for bad params', () => {
    render(<SignedNumbers params={{ range: [2, 9] }} mode="figure" />)
    expect(screen.getByRole('img', { name: 'Interactive coming soon' })).toBeTruthy()
  })
})
