import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EllipticCurve } from './EllipticCurve'
import { validate } from './validate'

const status = () => document.querySelector('[aria-live]')!.textContent

describe('EllipticCurve', () => {
  afterEach(cleanup)

  it('adds two points for the player and shows the exact sum', async () => {
    const user = userEvent.setup()
    const onInteract = vi.fn()
    render(<EllipticCurve params={{ a: 0, b: -2, showAddition: true }} mode="interactive" onInteract={onInteract} />)
    expect(status()).toBe('y² = x³ − 2: 2 rational points with small denominators in view. Pick one as P.')
    await user.click(screen.getByRole('button', { name: 'Add two points for me' }))
    expect(status()).toMatch(/^P \+ P = \(129\/100, −383\/1000\)/)
    expect(screen.getByText('(129/100, −383/1000)')).toBeTruthy()
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('picks P and Q by tap and by keyboard; P + (−P) is the point at infinity', async () => {
    const user = userEvent.setup()
    render(<EllipticCurve params={{ a: 0, b: 1, showAddition: true }} mode="interactive" />)
    await user.click(screen.getByRole('button', { name: 'Point (0, 1)' }))
    expect(status()).toBe('P = (0, 1). Now pick Q, or P again to double it.')
    screen.getByRole('button', { name: 'Point (2, 3)' }).focus()
    await user.keyboard('{Enter}')
    expect(status()).toMatch(/^P \+ Q = \(−1, 0\)/)
    await user.click(screen.getByRole('button', { name: /^Point \(2, 3\)/ }))
    await user.click(screen.getByRole('button', { name: 'Point (2, −3)' }))
    expect(status()).toMatch(/point at infinity/)
  })

  it('redraws for new a and b, and says when the curve is singular', () => {
    render(<EllipticCurve params={{ a: -2, b: 1 }} mode="interactive" />)
    const [a, b] = screen.getAllByRole('slider')
    fireEvent.change(a, { target: { value: '-3' } })
    expect(status()).toMatch(/^y² = x³ − 3x \+ 1: \d+ rational points? with small denominators in view\.$/)
    fireEvent.change(b, { target: { value: '2' } })
    expect(status()).toMatch(/not an elliptic curve/)
    // without showAddition the points are not buttons
    expect(screen.queryByRole('button', { name: /^Point/ })).toBeNull()
  })

  it('disables "add two points for me" when no pair adds up inside the view', () => {
    // y² = x³ + 2: only (−1, ±1) are in view, and 2·(−1, 1) lands far outside it
    render(<EllipticCurve params={{ a: 0, b: 2, showAddition: true }} mode="interactive" />)
    expect((screen.getByRole('button', { name: 'Add two points for me' }) as HTMLButtonElement).disabled).toBe(true)
    expect(status()).toMatch(/outside this view\.$/)
  })

  it('draws a still figure of an addition with no controls', () => {
    render(<EllipticCurve params={{ a: 0, b: 1, showAddition: true }} mode="figure" />)
    const label = screen.getByRole('img').getAttribute('aria-label')!
    expect(label).toMatch(/^The curve y² = x³ \+ 1/)
    expect(label).toMatch(/P \+ Q = \(/)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.queryByRole('slider')).toBeNull()
  })

  it('validates its params', () => {
    expect(validate({ a: -2, b: 1 })).toBeNull()
    expect(validate({ a: 0, b: -2, showAddition: true, view: { x: [-1, 4], y: [-6, 6] } })).toBeNull()
    expect(validate({ a: 0.5, b: 1 })).toMatch(/a must/)
    expect(validate({ a: 0, b: 11 })).toMatch(/b must/)
    expect(validate({ a: 0, b: 1, showAddition: 'yes' })).toMatch(/showAddition/)
    expect(validate({ a: 0, b: 1, view: { x: [2, 1], y: [-1, 1] } })).toMatch(/view.x/)
    expect(validate({ a: 0, b: 1, view: { x: [-1, 1e9], y: [-1, 1] } })).toMatch(/within/)
  })
})
