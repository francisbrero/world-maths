import { describe, expect, it } from 'vitest'
import { checkAnswer } from '../../engine/checkAnswer'
import { getBaseMap } from '../../engine/maps'
import { validateLevel } from '../../engine/validate'
import { levelFiles, levels } from './index'

describe('level files', () => {
  it('finds at least one level', () => {
    expect(levels.length).toBeGreaterThan(0)
  })

  it.each(Object.keys(levelFiles))('%s is a valid level', (path) => {
    expect(() => validateLevel(levelFiles[path], path)).not.toThrow()
  })

  it.each(levels.map((l) => [l.id, l.map]))('level %s names a known base map (%s)', (_id, map) => {
    expect(() => getBaseMap(map)).not.toThrow()
  })
})

describe('placeholder levels', () => {
  it('use different base maps, the ancient one first', () => {
    const maps = ['placeholder', 'placeholder-2'].map((id) => levels.find((l) => l.id === id)?.map)
    expect(maps).toEqual(['ancient-world', 'modern-world'])
  })
})

describe('placeholder level', () => {
  const placeholder = levels.find((l) => l.id === 'placeholder')
  const question = placeholder!.geographies[0].questions[0]

  it('loads and passes validation', () => {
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

// Content-track rules from docs/content.md that validateLevel doesn't enforce,
// so placeholder levels with fewer questions still load.
describe.each(levels.filter((l) => !l.id.startsWith('placeholder')).map((l) => [l.id, l] as const))('%s level content', (_id, level) => {
  it.each(level.geographies.map((g) => [g.id, g] as const))('%s follows the content-track rules', (_geoId, geography) => {
    expect(geography.card.history.length).toBeGreaterThanOrEqual(2)
    expect(geography.card.history.length).toBeLessThanOrEqual(3)
    expect(geography.questions).toHaveLength(10)
    expect(new Set(geography.questions.map((q) => q.prompt)).size).toBe(geography.questions.length)
    for (const question of geography.questions) {
      expect(question.hint, question.id).toBeTruthy()
      expect(question.explanation, question.id).toBeTruthy()
      expect(new Set(question.options).size, question.id).toBe(question.options.length)
    }
  })
})
