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
    expect(stepSymbol('0', 'digits', -1)).toBe('9')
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
    expect(status()).toBe('Your row differs from none of the 3 rows yet.')

    // place 1: tap once gives 0, the same as row 1's 0
    await user.click(screen.getByRole('button', { name: /^Place 1 of your row/ }))
    expect(status()).toBe('Place 1 is the same as row 1 there. Change it.')
    await user.click(screen.getByRole('button', { name: /^Place 1 of your row/ }))
    expect(status()).toBe('Your row differs from 1 of 3 rows so far.')

    // place 2 by keyboard: ArrowUp gives 0 (row 2 has 1 there); place 3 by typing 1
    screen.getByRole('button', { name: /^Place 2 of your row/ }).focus()
    await user.keyboard('{ArrowUp}')
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement?.getAttribute('aria-label')).toMatch(/^Place 3/)
    await user.keyboard('1')
    expect(status()).toBe('Your row differs from every row in the list at its diagonal place, so it is not in the list.')
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('flips the whole diagonal with a button, and starts a new list', async () => {
    const user = userEvent.setup()
    render(<DiagonalArgument params={{ rows: 5, alphabet: 'digits' }} mode="interactive" />)
    await user.click(screen.getByRole('button', { name: 'Flip the diagonal' }))
    expect(document.querySelector('[aria-live]')!.textContent).toMatch(/differs from every row/)
    await user.click(screen.getByRole('button', { name: 'New list' }))
    expect(document.querySelector('[aria-live]')!.textContent).toBe('Your row differs from none of the 5 rows yet.')
  })
})
