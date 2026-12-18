import { describe, expect, it } from 'vitest'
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

describe('the game', () => {
  it('opens on the Ancient level', () => {
    expect(levels[0].id).toBe('ancient')
    expect(levels[0].order).toBe(1)
  })
})

// Content-track rules from docs/content.md that validateLevel doesn't enforce.
describe.each(levels.map((l) => [l.id, l] as const))('%s level content', (_id, level) => {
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
