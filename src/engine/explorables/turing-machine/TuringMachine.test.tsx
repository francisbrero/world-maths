import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TuringMachine } from './TuringMachine'
import { validate } from './validate'

const status = () => document.querySelector('[aria-live]')!.textContent

describe('TuringMachine', () => {
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('steps forward and back, describing each rule, and calls onInteract once', async () => {
    const user = userEvent.setup()
    const onInteract = vi.fn()
    render(<TuringMachine params={{ program: 'busy-beaver-2' }} mode="interactive" onInteract={onInteract} />)
    expect(status()).toBe('Ready. Press Step to run the first rule.')
    await user.click(screen.getByRole('button', { name: 'Step' }))
    expect(status()).toBe('Step 1. In state A reading blank: write 1, move right, go to B.')
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(status()).toMatch(/^Ready/)
    for (let i = 0; i < 6; i++) await user.click(screen.getByRole('button', { name: 'Step' }))
    expect(status()).toMatch(/Halted after 6 steps with 4 ones on the tape\.$/)
    expect((screen.getByRole('button', { name: 'Step' }) as HTMLButtonElement).disabled).toBe(true)
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('runs to the end by itself', async () => {
    vi.useFakeTimers()
    render(<TuringMachine params={{ program: 'add-one', input: '111' }} mode="interactive" />)
    act(() => screen.getByRole('button', { name: 'Run' }).click())
    expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy()
    for (let i = 0; i < 10; i++) act(() => vi.advanceTimersByTime(450))
    expect(status()).toMatch(/111 \+ 1 = 1000 in binary \(7 \+ 1 = 8\)\.$/)
  })

  it('takes a new binary input and starts again', async () => {
    const user = userEvent.setup()
    render(<TuringMachine params={{ program: 'add-one' }} mode="interactive" />)
    const input = screen.getByRole('textbox', { name: 'Input (binary)' })
    await user.clear(input)
    await user.type(input, '10a01')
    expect((input as HTMLInputElement).value).toBe('1001')
    for (let i = 0; i < 7; i++) await user.click(screen.getByRole('button', { name: 'Step' }))
    expect(status()).toMatch(/1001 \+ 1 = 1010 in binary \(9 \+ 1 = 10\)\.$/)
  })

  it('copies more ones with the stepper', async () => {
    const user = userEvent.setup()
    render(<TuringMachine params={{ program: 'copy', input: '1' }} mode="interactive" />)
    await user.click(screen.getByRole('button', { name: 'More: Ones to copy' }))
    await user.click(screen.getByRole('button', { name: 'Run' }))
    // keep stepping until halted
    while (!(screen.getByRole('button', { name: 'Step' }) as HTMLButtonElement).disabled) await user.click(screen.getByRole('button', { name: 'Step' }))
    expect(status()).toMatch(/the block of 2 ones is now two blocks of 2\.$/)
  })

  it('computes Bernoulli numbers one operation at a time', async () => {
    const user = userEvent.setup()
    render(<TuringMachine params={{ program: 'bernoulli-steps', upTo: 4 }} mode="interactive" />)
    expect(status()).toBe('Ready to compute B₂ to B₄. Press Step.')
    await user.click(screen.getByRole('button', { name: 'Step' }))
    expect(status()).toBe('Step 1. A = −½ · 1/3 = −1/6')
    while (!(screen.getByRole('button', { name: 'Step' }) as HTMLButtonElement).disabled) await user.click(screen.getByRole('button', { name: 'Step' }))
    expect(status()).toMatch(/Done in 8 operations: B₂ = 1\/6, B₄ = −1\/30\.$/)
  })

  it('draws a still figure with no controls', () => {
    render(<TuringMachine params={{ program: 'busy-beaver-2', step: 6 }} mode="figure" />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/^A tape machine in state halt\. Tape: 1111\./)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('validates its params', () => {
    expect(validate({ program: 'copy' })).toBeNull()
    expect(validate({ program: 'add-one', input: '10110' })).toBeNull()
    expect(validate({ program: 'bernoulli-steps', upTo: 6 })).toBeNull()
    expect(validate({ program: 'halting' })).toMatch(/program/)
    expect(validate({ program: 'add-one', input: '102' })).toMatch(/binary/)
    expect(validate({ program: 'copy', input: '11111' })).toMatch(/ones/)
    expect(validate({ program: 'busy-beaver-2', input: '1' })).toMatch(/no input/)
    expect(validate({ program: 'bernoulli-steps', upTo: 7 })).toMatch(/even/)
    expect(validate({ program: 'copy', upTo: 4 })).toMatch(/only/)
    expect(validate({ program: 'copy', step: -1 })).toMatch(/step/)
  })
})
