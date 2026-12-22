import { describe, expect, it } from 'vitest'
import { scriptRuns } from './scripts'

describe('scriptRuns', () => {
  it('leaves text with no scripts as one run on the baseline', () => {
    expect(scriptRuns('p(4) = 5')).toEqual([{ text: 'p(4) = 5', shift: 'base' }])
    expect(scriptRuns('')).toEqual([])
  })

  it('raises each superscript as its base character', () => {
    expect(scriptRuns('xⁿ + yⁿ ≠ zⁿ')).toEqual([
      { text: 'x', shift: 'base' },
      { text: 'n', shift: 'super' },
      { text: ' + y', shift: 'base' },
      { text: 'n', shift: 'super' },
      { text: ' ≠ z', shift: 'base' },
      { text: 'n', shift: 'super' },
    ])
  })

  it('treats the Latin-1 squares and cubes like every other superscript', () => {
    expect(scriptRuns('y² = x(x − aⁿ)')).toEqual([
      { text: 'y', shift: 'base' },
      { text: '2', shift: 'super' },
      { text: ' = x(x − a', shift: 'base' },
      { text: 'n', shift: 'super' },
      { text: ')', shift: 'base' },
    ])
    expect(scriptRuns('¹³').map((run) => run.text)).toEqual(['13'])
  })

  it('keeps a whole exponent in one run, with a true minus sign', () => {
    expect(scriptRuns('nxⁿ⁻¹ dx')).toEqual([
      { text: 'nx', shift: 'base' },
      { text: 'n−1', shift: 'super' },
      { text: ' dx', shift: 'base' },
    ])
    expect(scriptRuns('10⁽⁺⁷⁾')[1]).toEqual({ text: '(+7)', shift: 'super' })
  })

  it('lowers subscripts, digits and letters', () => {
    expect(scriptRuns('B₂ = 1/6, x₀, aₙ₊₁')).toEqual([
      { text: 'B', shift: 'base' },
      { text: '2', shift: 'sub' },
      { text: ' = 1/6, x', shift: 'base' },
      { text: '0', shift: 'sub' },
      { text: ', a', shift: 'base' },
      { text: 'n+1', shift: 'sub' },
    ])
  })

  it('raises superscript letters written as modifier letters', () => {
    expect(scriptRuns('xᵐ + eˣ')).toEqual([
      { text: 'x', shift: 'base' },
      { text: 'm', shift: 'super' },
      { text: ' + e', shift: 'base' },
      { text: 'x', shift: 'super' },
    ])
  })

  it('splits a superscript straight after a subscript', () => {
    expect(scriptRuns('x₁²').map((run) => run.shift)).toEqual(['base', 'sub', 'super'])
  })
})
