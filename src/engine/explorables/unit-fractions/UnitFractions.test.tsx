import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  circleRule,
  compare,
  frac,
  greedyPiece,
  greedySplit,
  readParams,
  RHIND_2N_TABLE,
  show,
  sub,
  sumOfUnits,
  tableSplit,
} from './maths'
import { UnitFractions } from './UnitFractions'
import { validate } from './validate'

afterEach(cleanup)

const same = (a: ReturnType<typeof frac>, b: ReturnType<typeof frac>) => compare(a, b) === 0

describe('unit-fractions maths', () => {
  it('adds fractions exactly', () => {
    expect(show(sumOfUnits([4n, 28n]))).toBe('2/7')
    expect(show(sumOfUnits([2n, 10n]))).toBe('3/5')
    expect(show(sub(frac(2, 7), frac(1, 4)))).toBe('1/28')
    expect(show(frac(6, 10))).toBe('3/5')
  })

  it('holds the 2/n table for every odd n from 3 to 101, each row distinct and summing exactly to 2/n', () => {
    const ns = Object.keys(RHIND_2N_TABLE).map(Number)
    expect(ns).toEqual(Array.from({ length: 50 }, (_, i) => 2 * i + 3))
    for (const n of ns) {
      const row = RHIND_2N_TABLE[n].map(BigInt)
      expect(new Set(row).size, `2/${n}`).toBe(row.length)
      expect(same(sumOfUnits(row), frac(2, n)), `2/${n}`).toBe(true)
    }
    expect(tableSplit(2, 7)).toEqual([4n, 28n])
    expect(tableSplit(2, 13)).toEqual([8n, 52n, 104n])
    expect(tableSplit(2, 101)).toEqual([101n, 202n, 303n, 606n])
    expect(tableSplit(6, 10)).toBeNull()
    expect(tableSplit(2, 8)).toBeNull()
  })

  it('splits greedily, exactly, into distinct unit fractions', () => {
    expect(greedySplit(frac(2, 7))).toEqual([4n, 28n])
    expect(greedySplit(frac(2, 13))).toEqual([7n, 91n])
    expect(greedySplit(frac(6, 10))).toEqual([2n, 10n])
    expect(greedySplit(frac(4, 13))).toEqual([4n, 18n, 468n])
    // Sylvester: 4/17 needs a fourth piece with a 9-digit denominator.
    expect(greedySplit(frac(4, 17))).toEqual([5n, 29n, 1233n, 3039345n])
    for (let d = 3; d <= 60; d++)
      for (let n = 2; n < d; n++) {
        const pieces = greedySplit(frac(n, d))
        expect(new Set(pieces).size).toBe(pieces.length)
        expect(same(sumOfUnits(pieces), frac(n, d)), `${n}/${d}`).toBe(true)
        expect(pieces.length).toBeLessThanOrEqual(n)
      }
  })

  it('finds the next greedy piece, skipping pieces already used', () => {
    expect(greedyPiece(frac(2, 7), [])).toBe(4n)
    // 2/7 after 1/7: 1/7 is left, but it is used, so 1/8.
    expect(greedyPiece(frac(1, 7), [7n])).toBe(8n)
    expect(greedyPiece(frac(0, 1), [])).toBeNull()
  })

  it('works the circle rule: squaring 8/9 of the diameter is π = 256/81', () => {
    const rule = circleRule(9, 9)
    expect(rule.side).toBe(8)
    expect(rule.square).toBe(64)
    expect(rule.circle).toBeCloseTo(63.617, 3)
    expect(show(rule.impliedPi)).toBe('256/81')
    expect(Number(rule.impliedPi.n) / Number(rule.impliedPi.d)).toBeCloseTo(3.1605, 4)
    expect(rule.relativeError).toBeCloseTo(0.006016, 6)
    // The ratio does not depend on the size of the field.
    expect(circleRule(18, 9).square).toBe(256)
    expect(circleRule(18, 9).relativeError).toBeCloseTo(rule.relativeError, 12)
    // Of 1/2 to 1/20, taking away 1/9 comes closest to π.
    const off = (k: number) => Math.abs(circleRule(1, k).relativeError)
    for (let k = 2; k <= 20; k++) if (k !== 9) expect(off(k)).toBeGreaterThan(off(9))
    expect(show(circleRule(8, 8).impliedPi)).toBe('49/16')
  })

  it('falls back to safe params', () => {
    expect(readParams({})).toEqual({ mode: 'split', fractions: [[2, 7]], pieces: [4n, 28n], diameter: 9, takeAway: 9 })
    expect(readParams({ fractions: [[2, 13], [1, 2], 'x'] })).toMatchObject({ fractions: [[2, 13]], pieces: [8n, 52n, 104n] })
    expect(readParams({ fractions: [[6, 10]] }).pieces).toEqual([2n, 10n])
    // Pieces that add up to too much fall back to the default.
    expect(readParams({ fractions: [[2, 7]], pieces: [3, 4] }).pieces).toEqual([4n, 28n])
    expect(readParams({ mode: 'rhind-circle', diameter: 500, takeAway: 1 })).toMatchObject({ mode: 'rhind-circle', diameter: 9, takeAway: 9 })
  })
})

describe('unit-fractions validate', () => {
  it('accepts good params', () => {
    expect(validate({})).toBeNull()
    expect(validate({ fractions: [[2, 7], [2, 13], [6, 10]] })).toBeNull()
    expect(validate({ fractions: [[6, 10]], pieces: [2, 10] })).toBeNull()
    expect(validate({ fractions: [[2, 7]], pieces: [4] })).toBeNull()
    expect(validate({ mode: 'rhind-circle' })).toBeNull()
    expect(validate({ mode: 'rhind-circle', diameter: 18, takeAway: 8 })).toBeNull()
  })

  it('rejects bad params', () => {
    expect(validate({ mode: 'circle' })).toMatch(/mode/)
    expect(validate({ fractions: [] })).toMatch(/fractions/)
    expect(validate({ fractions: [[1, 7]] })).toMatch(/numerator/)
    expect(validate({ fractions: [[7, 7]] })).toMatch(/numerator/)
    expect(validate({ fractions: [[2, 1000]] })).toMatch(/denominator/)
    expect(validate({ fractions: [[2, 7], [2, 7]] })).toMatch(/repeat/)
    expect(validate({ pieces: [4, 4] })).toMatch(/differ/)
    expect(validate({ pieces: [3, 4] })).toMatch(/more than 2\/7/)
    expect(validate({ pieces: [1.5] })).toMatch(/whole/)
    expect(validate({ diameter: 9 })).toMatch(/rhind-circle/)
    expect(validate({ mode: 'rhind-circle', fractions: [[2, 7]] })).toMatch(/split/)
    expect(validate({ mode: 'rhind-circle', diameter: 0 })).toMatch(/diameter/)
    expect(validate({ mode: 'rhind-circle', takeAway: 21 })).toMatch(/takeAway/)
  })
})

describe('unit-fractions widget', () => {
  const input = () => screen.getByLabelText('Add a unit fraction')
  const type = (v: string) => fireEvent.change(input(), { target: { value: v } })
  const add = () => fireEvent.click(screen.getByRole('button', { name: /^Add/ }))
  const status = () => document.querySelector('.unit-fractions__status')!.textContent
  const eq = () => document.querySelector('.unit-fractions__eq')!.textContent

  it('lets the player split 2/7, refusing a repeat and a piece too big', () => {
    const onInteract = vi.fn()
    render(<UnitFractions mode="interactive" params={{ fractions: [[2, 7], [2, 13]] }} onInteract={onInteract} />)
    expect(eq()).toBe('2/7 = ?')
    expect((input() as HTMLInputElement).value).toBe('7')
    add()
    expect(onInteract).toHaveBeenCalledTimes(1)
    expect(eq()).toBe('2/7 = 1/7 + …')
    expect(status()).toBe('Left: 1/7.')
    // The next smaller piece is offered.
    expect((input() as HTMLInputElement).value).toBe('8')
    // 1/7 again is a repeat.
    type('7')
    expect(screen.getByRole('button', { name: 'Add 1/7' })).toHaveProperty('disabled', true)
    expect(screen.getByText(/already in/)).toBeTruthy()
    type('6')
    expect(screen.getByText('1/6 is more than what is left, 1/7.')).toBeTruthy()
    type('8')
    add()
    expect(screen.getByText('1/9 is more than what is left, 1/56.')).toBeTruthy()
    type('56')
    add()
    expect(eq()).toBe('2/7 = 1/7 + 1/8 + 1/56')
    expect(status()).toBe('Done, in 3 pieces. The 2/n table splits it as 1/4 + 1/28.')
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('takes the biggest piece that fits, shows the table, undoes and starts again', () => {
    render(<UnitFractions mode="interactive" params={{ fractions: [[2, 7], [2, 13], [6, 10]] }} />)
    fireEvent.click(screen.getByRole('button', { name: '2/13' }))
    fireEvent.click(screen.getByRole('button', { name: 'Biggest piece that fits' }))
    fireEvent.click(screen.getByRole('button', { name: 'Biggest piece that fits' }))
    expect(eq()).toBe('2/13 = 1/7 + 1/91')
    expect(screen.getByRole('button', { name: 'Biggest piece that fits' })).toHaveProperty('disabled', true)
    fireEvent.click(screen.getByRole('button', { name: 'The 2/n table' }))
    expect(eq()).toBe('2/13 = 1/8 + 1/52 + 1/104')
    expect(status()).toBe('Done, in 3 pieces: the same split as the 2/n table.')
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(status()).toBe('Left: 1/104.')
    fireEvent.click(screen.getByRole('button', { name: 'Start again' }))
    expect(eq()).toBe('2/13 = ?')
    // 6/10 is not in the 2/n table.
    fireEvent.click(screen.getByRole('button', { name: '6/10' }))
    expect(screen.queryByRole('button', { name: 'The 2/n table' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Biggest piece that fits' }))
    fireEvent.click(screen.getByRole('button', { name: 'Biggest piece that fits' }))
    expect(eq()).toBe('6/10 = 1/2 + 1/10')
    expect(status()).toBe('Done, in 2 pieces.')
  })

  it('knows the table split in any order', () => {
    render(<UnitFractions mode="interactive" params={{}} />)
    fireEvent.change(screen.getByLabelText('Add a unit fraction'), { target: { value: '28' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add 1/28' }))
    fireEvent.change(screen.getByLabelText('Add a unit fraction'), { target: { value: '4' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add 1/4' }))
    expect(status()).toBe('Done, in 2 pieces: the same split as the 2/n table.')
  })

  it('draws a still figure with no controls, hidden from screen readers', () => {
    const { container } = render(<UnitFractions mode="figure" params={{ fractions: [[6, 10]], pieces: [2, 10] }} />)
    expect(container.querySelectorAll('button, input')).toHaveLength(0)
    const svg = container.querySelector('svg')!
    expect(svg.getAttribute('aria-hidden')).toBe('true')
    expect(svg.textContent).toContain('6/10 = 1/2 + 1/10')
    expect(container.querySelectorAll('.unit-fractions__piece')).toHaveLength(2)
  })

  it('draws a partial split with what is left', () => {
    const { container } = render(<UnitFractions mode="figure" params={{ fractions: [[2, 7]], pieces: [4] }} />)
    expect(container.textContent).toContain('2/7 = 1/4 + …')
    expect(container.textContent).toContain('left 1/28')
  })

  it('shows the circle rule and lets the player change it', () => {
    const onInteract = vi.fn()
    render(<UnitFractions mode="interactive" params={{ mode: 'rhind-circle' }} onInteract={onInteract} />)
    expect(status()).toBe('Taking away 1/9 gives π ≈ 256/81 ≈ 3.1605, 0.6% too big. No other 1/k from 1/2 to 1/20 comes closer.')
    expect(screen.getByRole('img').textContent).toContain('8² = 64')
    // Taking away more: 1/8.
    fireEvent.click(screen.getByRole('button', { name: 'Take away: more' }))
    expect(status()).toBe('Taking away 1/8 gives π ≈ 49/16 ≈ 3.0625, 2.52% too small.')
    fireEvent.click(screen.getByRole('button', { name: 'Diameter: more' }))
    expect(screen.getByRole('img').textContent).toContain('8.75² = 76.5625')
    // Back to 1/9 on a field 10 across: the side 80/9 has no short decimal, so the square reads as a fraction.
    fireEvent.click(screen.getByRole('button', { name: 'Take away: less' }))
    expect(screen.getByRole('img').textContent).toContain('(80/9)² ≈ 79.01')
    expect(screen.getByRole('img').textContent).toContain('≈ 8.89')
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('draws the circle rule as a still figure', () => {
    const { container } = render(<UnitFractions mode="figure" params={{ mode: 'rhind-circle' }} />)
    expect(container.querySelectorAll('button')).toHaveLength(0)
    expect(container.textContent).toContain('256/81 ≈ 3.1605')
    expect(container.textContent).toContain('−1/9')
  })

  it('never crashes on bad params', () => {
    for (const params of [{}, { fractions: 'x' }, { fractions: [[5, 2]] }, { mode: 'rhind-circle', diameter: -3 }, { pieces: [0] }])
      for (const mode of ['figure', 'interactive'] as const) {
        const { unmount } = render(<UnitFractions mode={mode} params={params} />)
        unmount()
      }
  })
})
