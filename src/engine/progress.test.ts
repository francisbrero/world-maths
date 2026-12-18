import { afterEach, describe, expect, it } from 'vitest'
import {
  clearProgress,
  currentLevelIndex,
  emptyProgress,
  isLevelUnlocked,
  loadProgress,
  markDone,
  moveToLevel,
  saveProgress,
  type Progress,
} from './progress'
import type { Geography, Level } from './types'

const place = (id: string): Geography => ({
  id,
  name: id,
  lat: 0,
  lon: 0,
  card: { title: 't', date: 'd', history: ['h'] },
  questions: [{ id: 'q', prompt: 'p', options: ['a', 'b'], answerIndex: 0 }],
})
const level = (id: string, order: number, places: string[]): Level => ({
  id,
  order,
  title: id,
  period: 'p',
  map: 'modern-world',
  geographies: places.map(place),
})
const levels = [level('one', 1, ['a', 'b']), level('two', 2, ['a'])]
const progress = (levelId: string | null, done: Record<string, string[]>): Progress => ({ levelId, done })

describe('progress', () => {
  afterEach(() => localStorage.clear())

  it.each([
    ['nothing done', {}, false],
    ['level 1 partly done', { one: ['a'] }, false],
    ['the same place ids done in level 2 only', { two: ['a', 'b'] }, false],
    ['level 1 done', { one: ['a', 'b'] }, true],
  ])('level 2 is unlocked only when every location in level 1 is done: %s', (_, done, unlocked) => {
    const p = progress(null, done)
    expect(isLevelUnlocked(levels, 0, p)).toBe(true)
    expect(isLevelUnlocked(levels, 1, p)).toBe(unlocked)
  })

  it('moveToLevel refuses a locked level and moves to an unlocked one', () => {
    const partly = markDone(emptyProgress, 'one', 'a')
    expect(moveToLevel(levels, partly, 1)).toBe(partly)
    const done = markDone(partly, 'one', 'b')
    expect(moveToLevel(levels, done, 1).levelId).toBe('two')
  })

  it.each([
    ['nothing saved', progress(null, {})],
    ['an unknown level', progress('gone', { one: ['a', 'b'] })],
    ['a locked level', progress('two', { one: ['a'] })],
  ])('currentLevelIndex falls back to the first level for %s', (_, p) => {
    expect(currentLevelIndex(levels, p)).toBe(0)
  })

  it('currentLevelIndex returns a saved unlocked level', () => {
    expect(currentLevelIndex(levels, progress('two', { one: ['a', 'b'] }))).toBe(1)
  })

  it('progress survives a save and load', () => {
    const p = progress('two', { one: ['a', 'b'], two: ['a'] })
    saveProgress(p)
    expect(loadProgress()).toEqual(p)
  })

  it.each([
    ['nothing stored', null],
    ['not JSON', 'not json'],
    ['a wrong shape', '{"levelId":null,"done":3}'],
    ['a non-list of done ids', '{"levelId":"one","done":{"one":"a"}}'],
  ])('loadProgress returns empty progress for %s', (_, stored) => {
    if (stored !== null) localStorage.setItem('world-maths.progress', stored)
    expect(loadProgress()).toEqual(emptyProgress)
  })

  it('clearProgress removes saved progress', () => {
    saveProgress(progress('two', { one: ['a', 'b'] }))
    clearProgress()
    expect(loadProgress()).toEqual(emptyProgress)
  })
})
