import { describe, expect, it } from 'vitest'
import { checkAnswer } from './checkAnswer'
import first from './__fixtures__/game/01-first.json'
import { validateLevel } from './validate'

describe('checkAnswer', () => {
  const question = validateLevel(first, '01-first.json').geographies[0].questions[0]

  it('reads the fixture question', () => {
    expect(question.prompt).toBe('How many Rs are there in strawberry?')
  })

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
})
