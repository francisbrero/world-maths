import { describe, expect, it } from 'vitest'
import { checkAnswer, parseNumber } from './checkAnswer'
import first from './__fixtures__/game/01-first.json'
import type { ChoiceQuestion, EstimateQuestion, FillQuestion, OrderQuestion, TapQuestion } from './types'
import { validateLevel } from './validate'

describe('checkAnswer: choice', () => {
  // "How many Rs are there in strawberry?", options 1, 2, 3 and "I don't know".
  const question = validateLevel(first, '01-first.json').geographies[0].questions[0] as ChoiceQuestion

  it.each([
    ['3', true],
    ['1', false],
    ['2', false],
    ["I don't know", false],
  ])('on "%s" returns %s', (option, expected) => {
    const index = question.options.indexOf(option)
    expect(index).not.toBe(-1)
    expect(checkAnswer(question, index)).toBe(expected)
  })

  it('works the same with type "choice" written out', () => {
    expect(checkAnswer({ ...question, type: 'choice' }, 2)).toBe(true)
    expect(checkAnswer({ ...question, type: 'choice' }, 0)).toBe(false)
  })
})

describe('checkAnswer: order', () => {
  const question: OrderQuestion = { id: 'o', prompt: 'p', type: 'order', items: ['Euclid', 'Brahmagupta', 'Fibonacci', 'Euler'] }

  it('is right only when the whole sequence matches', () => {
    expect(checkAnswer(question, ['Euclid', 'Brahmagupta', 'Fibonacci', 'Euler'])).toBe(true)
    expect(checkAnswer(question, ['Brahmagupta', 'Euclid', 'Fibonacci', 'Euler'])).toBe(false)
    expect(checkAnswer(question, ['Euler', 'Fibonacci', 'Brahmagupta', 'Euclid'])).toBe(false)
  })

  it('is wrong for a partial or padded list, or an answer of another shape', () => {
    expect(checkAnswer(question, ['Euclid', 'Brahmagupta', 'Fibonacci'])).toBe(false)
    expect(checkAnswer(question, ['Euclid', 'Brahmagupta', 'Fibonacci', 'Euler', 'Gauss'])).toBe(false)
    expect(checkAnswer(question, 0)).toBe(false)
  })
})

describe('checkAnswer: estimate', () => {
  const question: EstimateQuestion = { id: 'e', prompt: 'p', type: 'estimate', min: 0, max: 100, step: 1, answer: 40, tolerance: 5 }

  it.each([
    [40, true],
    [35, true],
    [45, true],
    [34, false],
    [46, false],
    [0, false],
  ])('%s against 40 ± 5 is %s', (value, expected) => {
    expect(checkAnswer(question, value)).toBe(expected)
  })

  it('needs the exact value when the tolerance is 0', () => {
    const exact = { ...question, tolerance: 0 }
    expect(checkAnswer(exact, 40)).toBe(true)
    expect(checkAnswer(exact, 41)).toBe(false)
  })

  it('allows for floating-point error at the edge of the tolerance', () => {
    const fine: EstimateQuestion = { ...question, min: 0, max: 1, step: 0.1, answer: 0.3, tolerance: 0.1 }
    expect(checkAnswer(fine, 0.1 + 0.1 + 0.1 + 0.1)).toBe(true) // 0.4000000000000001
    expect(checkAnswer(fine, 0.2)).toBe(true)
    expect(checkAnswer(fine, 0.5)).toBe(false)
    expect(checkAnswer({ ...fine, tolerance: 0 }, 0.1 + 0.2)).toBe(true) // 0.30000000000000004
  })

  it('allows for floating-point error only, never a whole step, however large the numbers', () => {
    const big: EstimateQuestion = { ...question, min: 0, max: 2e9, step: 1, answer: 1e9, tolerance: 0 }
    expect(checkAnswer(big, 1e9)).toBe(true)
    expect(checkAnswer(big, 1e9 + 1)).toBe(false)
  })

  it('is wrong for a string', () => {
    expect(checkAnswer(question, '40')).toBe(false)
  })
})

describe('checkAnswer: fill', () => {
  const fill = (answer: string, accept?: string[]): FillQuestion => ({ id: 'f', prompt: 'p', type: 'fill', answer, ...(accept ? { accept } : {}) })

  it.each([
    ['Euclid', 'Euclid', true],
    ['Euclid', '  euclid ', true],
    ['Euclid', 'EUCLID', true],
    ['al-Khwarizmi', 'Al-Khwarizmi', true],
    ['Euclid', 'Euclides', false],
    ['Euclid', '', false],
    ['Leonardo of Pisa', 'leonardo   of  pisa', true],
  ])('text: %s accepts "%s": %s', (answer, typed, expected) => {
    expect(checkAnswer(fill(answer), typed)).toBe(expected)
  })

  it.each([
    ['0.5', '.5', true],
    ['0.5', '0.50', true],
    ['0.5', '+0.5', true],
    ['.5', '0.5', true],
    ['7', '7.0', true],
    ['7', '07', true],
    ['-3', '−3', true],
    ['-3', '3', false],
    ['1729', '1,729', true],
    ['1729', '1 729', true],
    ['1000000', '1,000,000', true],
    ['0.5', '0.51', false],
    ['3.14', '3.14159', false],
  ])('numbers: %s accepts "%s": %s', (answer, typed, expected) => {
    expect(checkAnswer(fill(answer), typed)).toBe(expected)
  })

  it('compares a fraction as text, not as its value', () => {
    expect(checkAnswer(fill('22/7'), '22/7')).toBe(true)
    expect(checkAnswer(fill('22/7'), '3.142857')).toBe(false)
    expect(checkAnswer(fill('3.142857'), '22/7')).toBe(false)
  })

  it('accepts any of the accept alternatives, with the same rules', () => {
    const question = fill('Leonardo of Pisa', ['Fibonacci', '1202'])
    expect(checkAnswer(question, 'fibonacci')).toBe(true)
    expect(checkAnswer(question, ' FIBONACCI ')).toBe(true)
    expect(checkAnswer(question, '1202.0')).toBe(true)
    expect(checkAnswer(question, 'Leonardo')).toBe(false)
  })

  it('is wrong for an answer of another shape', () => {
    expect(checkAnswer(fill('7'), 7)).toBe(false)
  })
})

describe('parseNumber', () => {
  it.each([
    ['3', 3],
    ['-2.5', -2.5],
    ['.5', 0.5],
    ['5.', 5],
    ['1,234.5', 1234.5],
    ['12 345', 12345],
    ['−4', -4],
    ['22/7', null],
    ['0,5', null],
    ['1,23', null],
    ['1e3', null],
    ['', null],
    ['.', null],
    ['twelve', null],
  ])('"%s" is %s', (text, expected) => {
    expect(parseNumber(text)).toBe(expected)
  })
})

describe('checkAnswer: tap', () => {
  const question: TapQuestion = {
    id: 't',
    prompt: 'p',
    type: 'tap',
    figure: { widget: 'graph-walk', params: {} },
    hotspots: [
      { id: 'a', x: 10, y: 10, r: 5, label: 'A' },
      { id: 'b', x: 50, y: 50, r: 5, label: 'B' },
    ],
    answerId: 'b',
  }

  it('is right only for the answer hotspot', () => {
    expect(checkAnswer(question, 'b')).toBe(true)
    expect(checkAnswer(question, 'a')).toBe(false)
    expect(checkAnswer(question, 'B')).toBe(false)
  })
})
