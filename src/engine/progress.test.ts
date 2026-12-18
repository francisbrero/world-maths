import { afterEach, describe, expect, it } from 'vitest'
import {
  currentAt,
  currentLevelIndex,
  emptyProgress,
  failedAt,
  isLevelUnlocked,
  loadProgress,
  markDone,
  moveToLevel,
  recordFail,
  saveProgress,
  setCurrent,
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
const progress = (levelId: string | null, done: Record<string, string[]>): Progress => ({
  levelId,
  done,
  failed: {},
  current: {},
})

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

  it('completing level 1 after a stale save to level 2 still stops on level 1', () => {
    let p = progress('two', {})
    expect(currentLevelIndex(levels, p)).toBe(0)
    p = markDone(markDone(p, 'one', 'a'), 'one', 'b')
    expect(currentLevelIndex(levels, p)).toBe(0)
  })

  it('progress survives a save and load', () => {
    const p = {
      ...progress('two', { one: ['a', 'b'], two: ['a'] }),
      failed: { two: { a: ['q2', 'q5'] } },
      current: { two: { a: 'q7' } },
    }
    saveProgress(p)
    expect(loadProgress()).toEqual(p)
  })

  it('recordFail keeps failed ids per location until every question is failed, then restarts the card', () => {
    const questions = ['q1', 'q2', 'q3'].map((id) => ({ id, prompt: id, options: ['a', 'b'], answerIndex: 0 }))
    let p = recordFail(emptyProgress, 'one', 'a', questions, 'q2')
    p = recordFail(p, 'one', 'a', questions, 'q1')
    expect(failedAt(p, 'one', 'a')).toEqual(['q2', 'q1'])
    expect(failedAt(p, 'one', 'b')).toEqual([])
    expect(failedAt(p, 'two', 'a')).toEqual([])
    expect(failedAt(markDone(p, 'one', 'b'), 'one', 'a')).toEqual(['q2', 'q1'])

    p = recordFail(p, 'one', 'a', questions, 'q3')
    expect(failedAt(p, 'one', 'a')).toEqual([])
  })

  it('setCurrent saves the current question per location and clears it', () => {
    let p = setCurrent(emptyProgress, 'one', 'a', 'q7')
    p = setCurrent(p, 'one', 'b', 'q3')
    expect(currentAt(p, 'one', 'a')).toBe('q7')
    expect(currentAt(p, 'one', 'b')).toBe('q3')
    expect(currentAt(p, 'two', 'a')).toBeUndefined()
    expect(currentAt(setCurrent(p, 'one', 'a', 'q2'), 'one', 'a')).toBe('q2')
    expect(currentAt(setCurrent(p, 'one', 'a'), 'one', 'a')).toBeUndefined()
    expect(currentAt(setCurrent(p, 'one', 'a'), 'one', 'b')).toBe('q3')
  })

  it('recordFail clears the current question of that location only', () => {
    const questions = ['q1', 'q2'].map((id) => ({ id, prompt: id, options: ['a', 'b'], answerIndex: 0 }))
    const p = recordFail(setCurrent(setCurrent(emptyProgress, 'one', 'a', 'q2'), 'one', 'b', 'q1'), 'one', 'a', questions, 'q2')
    expect(currentAt(p, 'one', 'a')).toBeUndefined()
    expect(currentAt(p, 'one', 'b')).toBe('q1')
  })

  it('recordFail restarts a pool of 1 at once', () => {
    const only = [{ id: 'q', prompt: 'p', options: ['a', 'b'], answerIndex: 0 }]
    expect(failedAt(recordFail(emptyProgress, 'one', 'a', only, 'q'), 'one', 'a')).toEqual([])
  })

  it.each([
    ['saved before failed questions were tracked', '{"levelId":"one","done":{"one":["a"]}}'],
    ['an unreadable failed list', '{"levelId":"one","done":{"one":["a"]},"failed":{"one":{"a":"q1"}}}'],
    ])('loadProgress keeps the done locations of progress %s', (_, stored) => {
    localStorage.setItem('world-maths.progress', stored)
    expect(loadProgress()).toEqual({ levelId: 'one', done: { one: ['a'] }, failed: {}, current: {} })
  })

  it.each([
    ['saved before current questions were tracked', '{"levelId":"one","done":{"one":["a"]},"failed":{"one":{"a":["q1"]}}}'],
    ['an unreadable current map', '{"levelId":"one","done":{"one":["a"]},"failed":{"one":{"a":["q1"]}},"current":{"one":{"a":["q1"]}}}'],
  ])('loadProgress keeps the done locations and failed questions of progress %s', (_, stored) => {
    localStorage.setItem('world-maths.progress', stored)
    expect(loadProgress()).toEqual({ levelId: 'one', done: { one: ['a'] }, failed: { one: { a: ['q1'] } }, current: {} })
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
})
