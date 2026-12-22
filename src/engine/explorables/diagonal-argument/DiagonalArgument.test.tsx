import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DiagonalArgument } from './DiagonalArgument'
import { diagonal, differences, flipDiagonal, makeRows, rowsFromStrings, stepSymbol } from './diagonal'
import { validate } from './validate'

describe('diagonal argument maths', () => {
  it('the flipped diagonal differs from every row, for any list', () => {
    for (const alphabet of ['binary', 'digits'] as const) {
      for (let seed = 1; seed < 50; seed++) {
        const rows = makeRows(6, alphabet, seed)
        const flipped = flipDiagonal(rows, alphabet)
        expect(differences(flipped, rows).every(Boolean)).toBe(true)
        for (const row of rows) expect(row.join('')).not.toBe(flipped.join(''))
      }
    }
  })

  it('uses only 4 and 5 for digits, so no number has two decimal forms', () => {
    const rows = rowsFromStrings(['5000', '0900', '0050', '9999'])
    expect(diagonal(rows)).toEqual(['5', '9', '5', '9'])
    expect(flipDiagonal(rows, 'digits')).toEqual(['4', '5', '4', '5'])
  })

  it('makes different rows and steps symbols round the alphabet', () => {
    const rows = makeRows(8, 'binary', 3)
    expect(new Set(rows.map((r) => r.join(''))).size).toBe(8)
    expect(stepSymbol(null, 'binary')).toBe('0')
    expect(stepSymbol('1', 'binary')).toBe('0')
    expect(stepSymbol(null, 'digits')).toBe('1')
    expect(stepSymbol('8', 'digits')).toBe('1')
    expect(stepSymbol('1', 'digits', -1)).toBe('8')
  })

  it('never offers 0 or 9 for a new digit row, however far it steps', () => {
    let symbol: string | null = null
    const seen = new Set<string>()
    for (let i = 0; i < 20; i++) seen.add((symbol = stepSymbol(symbol, 'digits')))
    for (let i = 0; i < 20; i++) seen.add((symbol = stepSymbol(symbol, 'digits', -1)))
    expect([...seen].sort()).toEqual(['1', '2', '3', '4', '5', '6', '7', '8'])
  })

  it('validates its params', () => {
    expect(validate({ rows: 6, alphabet: 'binary' })).toBeNull()
    expect(validate({ rows: ['0101', '1100', '0011', '1111'], alphabet: 'binary' })).toBeNull()
    expect(validate({ rows: 2, alphabet: 'binary' })).toMatch(/rows/)
    expect(validate({ rows: 6, alphabet: 'hex' })).toMatch(/alphabet/)
    expect(validate({ rows: ['01', '10', '11'], alphabet: 'binary' })).toMatch(/at least 3 symbols/)
    expect(validate({ rows: ['01', '10'], alphabet: 'binary' })).toMatch(/3 to 8/)
    expect(validate({ rows: ['012', '120', '201'], alphabet: 'binary' })).toMatch(/outside/)
    expect(validate({ rows: ['011', '011', '101'], alphabet: 'binary' })).toMatch(/differ/)
  })
})

describe('DiagonalArgument', () => {
  afterEach(cleanup)

  it('draws a still figure with the new row filled in and no controls', () => {
    render(<DiagonalArgument params={{ rows: ['010', '111', '000'], alphabet: 'binary' }} mode="figure" />)
    const figure = screen.getByRole('img')
    expect(figure.getAttribute('aria-label')).toContain('diagonal marked: 0 1 0')
    expect(figure.getAttribute('aria-label')).toContain('1 0 1')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('builds a row place by place, by tap and by keyboard, and calls onInteract once', async () => {
    const user = userEvent.setup()
    const onInteract = vi.fn()
    render(<DiagonalArgument params={{ rows: ['010', '111', '000'], alphabet: 'binary' }} mode="interactive" onInteract={onInteract} />)
    const status = () => document.querySelector('[aria-live]')!.textContent
    expect(status()).toBe('None of the 3 diagonal places changed yet.')

    // place 1: tap once gives 0, the same as row 1's 0
    await user.click(screen.getByRole('button', { name: /^Place 1 of your row/ }))
    expect(status()).toBe('Place 1 is the same as row 1 there. Change it.')
    await user.click(screen.getByRole('button', { name: /^Place 1 of your row/ }))
    expect(status()).toBe('1 of 3 diagonal places changed so far.')

    // place 2 by keyboard: ArrowUp gives 0 (row 2 has 1 there); place 3 by typing 1
    screen.getByRole('button', { name: /^Place 2 of your row/ }).focus()
    await user.keyboard('{ArrowUp}')
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement?.getAttribute('aria-label')).toMatch(/^Place 3/)
    await user.keyboard('1')
    expect(status()).toBe('Your row differs from every row in the list at its diagonal place, so it is not in the list.')
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('with digits, taps cycle 1 to 8, and typing 0 or 9 changes nothing and says why', async () => {
    const user = userEvent.setup()
    render(<DiagonalArgument params={{ rows: ['4096', '1729', '3807', '6253'], alphabet: 'digits' }} mode="interactive" />)
    const status = () => document.querySelector('[aria-live]')!.textContent
    const place = (i: number) => screen.getByRole('button', { name: new RegExp(`^Place ${i} of your row`) })
    expect(screen.getByText(/Digits run from 1 to 8\./)).toBeTruthy()

    // place 1: the first tap gives 1, eight more go 2, …, 8 and back to 1, never 9 or 0
    const shown: string[] = []
    for (let i = 0; i < 9; i++) {
      await user.click(place(1))
      shown.push(place(1).getAttribute('aria-label')!.match(/your row: (\d)/)![1])
    }
    expect(shown).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '1'])

    // place 2 by keyboard: ArrowDown from empty gives 8; typing 9 or 0 leaves it at 8
    place(2).focus()
    await user.keyboard('{ArrowDown}')
    expect(place(2).getAttribute('aria-label')).toMatch(/your row: 8\./)
    await user.keyboard('9')
    expect(place(2).getAttribute('aria-label')).toMatch(/your row: 8\./)
    expect(status()).toBe('0 and 9 are left out, because 0.1999… and 0.2 are the same number.')
    await user.keyboard('0')
    expect(place(2).getAttribute('aria-label')).toMatch(/your row: 8\./)

    // a digit it can use clears the message
    await user.keyboard('5')
    expect(status()).toBe('2 of 4 diagonal places changed so far.')
  })

  it('keeps 0 and 1 for binary rows', async () => {
    const user = userEvent.setup()
    render(<DiagonalArgument params={{ rows: ['010', '111', '000'], alphabet: 'binary' }} mode="interactive" />)
    expect(screen.queryByText(/1 to 8/)).toBeNull()
    screen.getByRole('button', { name: /^Place 1 of your row/ }).focus()
    await user.keyboard('0')
    expect(screen.getByRole('button', { name: /^Place 1 of your row/ }).getAttribute('aria-label')).toMatch(/your row: 0\./)
  })

  it('flips the whole diagonal with a button, and starts a new list', async () => {
    const user = userEvent.setup()
    render(<DiagonalArgument params={{ rows: 5, alphabet: 'digits' }} mode="interactive" />)
    await user.click(screen.getByRole('button', { name: 'Flip the diagonal' }))
    expect(document.querySelector('[aria-live]')!.textContent).toMatch(/differs from every row/)
    await user.click(screen.getByRole('button', { name: 'New list' }))
    expect(document.querySelector('[aria-live]')!.textContent).toBe('None of the 5 diagonal places changed yet.')
  })
})
