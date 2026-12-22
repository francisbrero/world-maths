import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FermatSearch } from './FermatSearch'
import { validate } from './validate'

const status = () => document.querySelector('[aria-live]')!.textContent

describe('FermatSearch', () => {
  afterEach(cleanup)

  it('starts balanced on 3, 4, 5 and tips for n = 3', async () => {
    const user = userEvent.setup()
    const onInteract = vi.fn()
    render(<FermatSearch params={{ maxValue: 20 }} mode="interactive" onInteract={onInteract} />)
    expect(status()).toBe('3² + 4² = 25 and 5² = 25: equal. A Pythagorean triple.')
    await user.click(screen.getByRole('button', { name: 'n = 3' }))
    expect(status()).toBe('3³ + 4³ = 91 and 5³ = 125: off by 34.')
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('finds triples and near misses, and the closest z', async () => {
    const user = userEvent.setup()
    render(<FermatSearch params={{ maxValue: 20 }} mode="interactive" />)
    await user.click(screen.getByRole('button', { name: 'Find a triple' }))
    expect(status()).toMatch(/^3² \+ 4² = 25/)
    await user.click(screen.getByRole('button', { name: 'Find a triple' }))
    expect(status()).toBe('6² + 8² = 100 and 10² = 100: equal. A Pythagorean triple.')
    await user.click(screen.getByRole('button', { name: 'n = 3' }))
    await user.click(screen.getByRole('button', { name: 'Find a near miss' }))
    expect(status()).toBe('6³ + 8³ = 728 and 9³ = 729: off by 1. A near miss: as close as whole numbers get.')
    await user.click(screen.getByRole('button', { name: 'Find a near miss' }))
    expect(status()).toMatch(/^9³ \+ 10³ = 1 729 and 12³ = 1 728: off by 1\./)
    // nudge z, then ask for the closest z again
    await user.click(screen.getByRole('button', { name: 'z plus 1' }))
    expect(status()).toMatch(/13³ = 2 197/)
    await user.click(screen.getByRole('button', { name: 'Closest z' }))
    expect(status()).toMatch(/12³ = 1 728/)
  })

  it('only calls a gap of 1 a near miss', async () => {
    const user = userEvent.setup()
    render(<FermatSearch params={{ maxValue: 30, start: [18, 20, 24, 3] }} mode="interactive" />)
    expect(status()).toBe('18³ + 20³ = 13 832 and 24³ = 13 824: off by 8.')
    await user.click(screen.getByRole('button', { name: 'Closest z' }))
    expect(status()).toMatch(/24³ = 13 824: off by 8\.$/)
  })

  it('moves x with its slider and its buttons', async () => {
    const user = userEvent.setup()
    render(<FermatSearch params={{ maxValue: 20 }} mode="interactive" />)
    fireEvent.change(screen.getByRole('slider', { name: 'x' }), { target: { value: '5' } })
    expect(status()).toMatch(/^5² \+ 4² = 41/)
    await user.click(screen.getByRole('button', { name: 'x minus 1' }))
    expect(status()).toMatch(/^4² \+ 4² = 32/)
  })

  it('draws the near miss 6³ + 8³ against 9³ as its figure, with no controls', () => {
    render(<FermatSearch params={{ maxValue: 20 }} mode="figure" />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      'A balance: 6³ + 8³ = 728 on the left, 9³ = 729 on the right. The right side is heavier by 1.',
    )
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('validates its params', () => {
    expect(validate({ maxValue: 20 })).toBeNull()
    expect(validate({ maxValue: 20, start: [6, 8, 9, 3] })).toBeNull()
    expect(validate({ maxValue: 4 })).toMatch(/maxValue/)
    expect(validate({ maxValue: 101 })).toMatch(/maxValue/)
    expect(validate({ maxValue: 20, start: [6, 8, 9] })).toMatch(/start/)
    expect(validate({ maxValue: 20, start: [6, 8, 21, 3] })).toMatch(/maxValue/)
    expect(validate({ maxValue: 20, start: [6, 8, 9, 6] })).toMatch(/n must/)
  })
})
