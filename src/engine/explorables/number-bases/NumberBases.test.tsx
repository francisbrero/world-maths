import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { digitsIn, egyptianCounts, readParams, romanParts, toRoman, wedges } from './maths'
import { NumberBases } from './NumberBases'
import { validate } from './validate'

/** Reads a Roman numeral back, to check toRoman() from the other side. */
function fromRoman(s: string): number {
  const v: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }
  let total = 0
  for (let i = 0; i < s.length; i++) total += v[s[i]] < (v[s[i + 1]] ?? 0) ? -v[s[i]] : v[s[i]]
  return total
}

describe('number-bases maths', () => {
  it('writes Roman numerals in the usual subtractive form', () => {
    expect(toRoman(4)).toBe('IV')
    expect(toRoman(9)).toBe('IX')
    expect(toRoman(14)).toBe('XIV')
    expect(toRoman(40)).toBe('XL')
    expect(toRoman(1994)).toBe('MCMXCIV')
    expect(toRoman(3661)).toBe('MMMDCLXI')
    expect(toRoman(3999)).toBe('MMMCMXCIX')
    expect(toRoman(0)).toBeNull()
    expect(toRoman(4000)).toBeNull()
    for (let n = 1; n <= 3999; n++) {
      const r = toRoman(n)!
      expect(fromRoman(r)).toBe(n)
      expect(r).not.toMatch(/IIII|XXXX|CCCC|MMMM|VV|LL|DD/)
    }
    expect(romanParts(3661)).toEqual([
      { value: 3000, letters: 'MMM' },
      { value: 600, letters: 'DC' },
      { value: 60, letters: 'LX' },
      { value: 1, letters: 'I' },
    ])
  })

  it('writes base 60, with empty places', () => {
    expect(digitsIn(59, 60)).toEqual([59])
    expect(digitsIn(60, 60)).toEqual([1, 0])
    expect(digitsIn(3600, 60)).toEqual([1, 0, 0])
    expect(digitsIn(3661, 60)).toEqual([1, 1, 1])
    expect(wedges(59)).toEqual({ tens: 5, units: 9 })
    for (let n = 1; n <= 20_000; n += 7) {
      const digits = digitsIn(n, 60)
      expect(digits.reduce((sum, d) => sum * 60 + d, 0)).toBe(n)
      expect(digits.every((d) => d >= 0 && d < 60)).toBe(true)
    }
  })

  it('counts Egyptian signs, ones first', () => {
    expect(egyptianCounts(3661)).toEqual([1, 6, 6, 3, 0, 0, 0])
    expect(egyptianCounts(1_000_000)).toEqual([0, 0, 0, 0, 0, 0, 1])
    expect(egyptianCounts(9_999_999)).toEqual([9, 9, 9, 9, 9, 9, 9])
  })

  it('writes binary', () => {
    expect(digitsIn(1, 2)).toEqual([1])
    expect(digitsIn(10, 2)).toEqual([1, 0, 1, 0])
    expect(digitsIn(3661, 2).join('')).toBe((3661).toString(2))
  })

  it('falls back to safe params', () => {
    expect(readParams({})).toEqual({ systems: ['babylonian', 'egyptian', 'roman', 'hindu-arabic', 'binary'], start: 1, max: 9999 })
    expect(readParams({ systems: ['roman', 'roman', 'nope'], start: 50000 })).toEqual({ systems: ['roman'], start: 50000, max: 50000 })
  })
})

describe('number-bases validate', () => {
  it('accepts the catalogue params', () => {
    expect(validate({ systems: ['babylonian', 'hindu-arabic'], start: 3661 })).toBeNull()
    expect(validate({ systems: ['egyptian'], start: 1_000_000, max: 9_999_999 })).toBeNull()
  })

  it('rejects bad params', () => {
    expect(validate({ start: 1 })).toMatch(/systems/)
    expect(validate({ systems: [], start: 1 })).toMatch(/systems/)
    expect(validate({ systems: ['mayan'], start: 1 })).toMatch(/systems/)
    expect(validate({ systems: ['roman', 'roman'], start: 1 })).toMatch(/repeat/)
    expect(validate({ systems: ['roman'] })).toMatch(/start/)
    expect(validate({ systems: ['roman'], start: 0 })).toMatch(/start/)
    expect(validate({ systems: ['roman'], start: 12.5 })).toMatch(/start/)
    expect(validate({ systems: ['roman'], start: 100, max: 50 })).toMatch(/start/)
    expect(validate({ systems: ['roman'], start: 1, max: 10_000_000 })).toMatch(/max/)
    expect(validate({ systems: ['roman'], start: 1, max: 1 })).toMatch(/max/)
  })
})

describe('NumberBases', () => {
  afterEach(cleanup)
  const params = { systems: ['babylonian', 'roman', 'binary'], start: 59 }

  it('nudges with buttons and arrow keys, and calls onInteract once', () => {
    const onInteract = vi.fn()
    render(<NumberBases params={params} mode="interactive" onInteract={onInteract} />)
    const input = screen.getByRole('textbox', { name: 'Number' }) as HTMLInputElement
    fireEvent.click(screen.getByRole('button', { name: 'One more' }))
    expect(onInteract).toHaveBeenCalledTimes(1)
    expect(input.value).toBe('60')
    expect(screen.getByText('1,0 = 1×60')).toBeTruthy()
    expect(screen.getByText('60: Babylonian 1, 0 in base 60; Roman LX; Binary 111100.')).toBeTruthy()
    fireEvent.keyDown(input, { key: 'ArrowUp' })
    expect(input.value).toBe('61')
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(input.value).toBe('59')
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('takes a typed number and flags one out of range', () => {
    render(<NumberBases params={params} mode="interactive" />)
    const input = screen.getByRole('textbox', { name: 'Number' }) as HTMLInputElement
    fireEvent.change(input, { target: { value: '1994' } })
    expect(screen.getByLabelText('MCMXCIV')).toBeTruthy()
    fireEvent.change(input, { target: { value: '0' } })
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByText('Pick a whole number from 1 to 9999.')).toBeTruthy()
    // The drawing keeps the last good number, and leaving the field restores it.
    expect(screen.getByLabelText('MCMXCIV')).toBeTruthy()
    fireEvent.blur(input)
    expect(input.value).toBe('1994')
  })

  it('says when Roman numerals run out', () => {
    render(<NumberBases params={{ systems: ['roman'], start: 3999 }} mode="interactive" />)
    fireEvent.click(screen.getByRole('button', { name: 'One more' }))
    expect(screen.getByText('Past 3999, Roman numerals need extra marks.')).toBeTruthy()
  })

  it('draws a still figure with no controls', () => {
    render(<NumberBases params={{ systems: ['egyptian', 'hindu-arabic'], start: 3661 }} mode="figure" />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.queryAllByRole('textbox')).toHaveLength(0)
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      '3661 written 2 ways: Egyptian 3 lotuses, 6 coils of rope, 6 hobbles, 1 stroke; Hindu–Arabic 3661',
    )
  })
})
