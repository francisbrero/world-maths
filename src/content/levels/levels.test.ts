import { describe, expect, it } from 'vitest'
import { checkAnswer } from '../../engine/checkAnswer'
import { levels } from './index'

describe('placeholder level', () => {
  const question = levels[0].geographies[0].questions[0]

  it('loads and passes validation', () => {
    expect(levels).toHaveLength(1)
    expect(question.prompt).toBe('How many Rs are there in strawberry?')
  })

  it.each([
    ['3', true],
    ['1', false],
    ['2', false],
    ["I don't know", false],
  ])('checkAnswer on "%s" returns %s', (option, expected) => {
    const index = question.options.indexOf(option)
    expect(index).not.toBe(-1)
    expect(checkAnswer(question, index)).toBe(expected)
  })
})
