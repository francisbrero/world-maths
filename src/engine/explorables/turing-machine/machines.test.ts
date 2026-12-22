import { describe, expect, it } from 'vitest'
import { countOnes, formatF, HALT, MACHINES, runBernoulli, runMachine, tapeText } from './machines'

describe('turing machines', () => {
  it('add-one adds 1 to every binary number up to 8 digits', () => {
    for (let n = 0; n < 256; n++) {
      const input = n.toString(2)
      const frames = runMachine(MACHINES['add-one'], input)
      const last = frames[frames.length - 1]
      expect(last.state).toBe(HALT)
      expect(parseInt(tapeText(last.tape), 2)).toBe(n + 1)
    }
    const frames = runMachine(MACHINES['add-one'], '1011')
    expect(tapeText(frames[frames.length - 1].tape)).toBe('1100')
    // 4 steps right, 1 onto the blank, 2 carrying, 1 writing the 1.
    expect(frames.length - 1).toBe(8)
  })

  it('copy turns a block of n ones into two blocks of n ones', () => {
    for (let n = 1; n <= 4; n++) {
      const frames = runMachine(MACHINES.copy, '1'.repeat(n))
      const last = frames[frames.length - 1]
      expect(last.state).toBe(HALT)
      expect(tapeText(last.tape)).toBe(`${'1'.repeat(n)}_${'1'.repeat(n)}`)
    }
  })

  it('the 2-state busy beaver halts after 6 steps with four 1s on a blank tape', () => {
    const frames = runMachine(MACHINES['busy-beaver-2'], '')
    const last = frames[frames.length - 1]
    expect(frames.length - 1).toBe(6)
    expect(last.state).toBe(HALT)
    expect(countOnes(last.tape)).toBe(4)
    expect(tapeText(last.tape)).toBe('1111')
  })

  it('describes each step and names the rule that fires next', () => {
    const frames = runMachine(MACHINES['busy-beaver-2'], '')
    expect(frames[0].next).toBe('A:_')
    expect(frames[1].did).toBe('In state A reading blank: write 1, move right, go to B.')
    expect(frames[frames.length - 1].next).toBeUndefined()
  })
})

describe('bernoulli steps', () => {
  it('computes B2 to B12 exactly', () => {
    const frames = runBernoulli(12)
    const store = frames[frames.length - 1].store.slice(2).map((f) => formatF(f!))
    expect(store).toEqual(['1/6', '−1/30', '1/42', '−1/30', '5/66', '−691/2730'])
  })

  it('takes 2m + 1 operations for B2m: 24 for B2 to B8', () => {
    expect(runBernoulli(8).length - 1).toBe(3 + 5 + 7 + 9)
  })

  it('writes the coefficients as the products of the recurrence', () => {
    const dids = runBernoulli(6).map((f) => f.did)
    expect(dids).toContain('A = −½ · 5/7 = −5/14')
    expect(dids).toContain('A = 6 / 2 = 3')
    expect(dids).toContain('A = 6·5·4 / (2·3·4) = 5')
    expect(dids[dids.length - 1]).toBe('B₆ = −Σ = 1/42')
  })
})
