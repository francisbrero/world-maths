import { describe, expect, it } from 'vitest'
import { firstQuestion, nextQuestion } from './rotation'
import type { Question } from './types'

const question = (id: string): Question => ({ id, prompt: id, options: ['a', 'b'], answerIndex: 0 })
const pool = ['q1', 'q2', 'q3', 'q4'].map(question)
const ids = (questions: Question[]) => questions.map((q) => q.id)

describe('rotation', () => {
  it('opens on the first question not failed, or the first one when all are', () => {
    expect(firstQuestion(pool, []).id).toBe('q1')
    expect(firstQuestion(pool, ['q1', 'q2']).id).toBe('q3')
    expect(firstQuestion(pool, ids(pool)).id).toBe('q1')
  })

  it('opens on the current question unless it is failed or not in the pool', () => {
    expect(firstQuestion(pool, ['q1'], 'q3').id).toBe('q3')
    expect(firstQuestion(pool, ['q1', 'q3'], 'q3').id).toBe('q2')
    expect(firstQuestion(pool, ['q1'], 'gone').id).toBe('q2')
    expect(firstQuestion(pool, [], undefined).id).toBe('q1')
  })

  it.each([0, 0.5, 0.99])('never moves to a failed question or the current one (random %s)', (r) => {
    const next = nextQuestion(pool, ['q1', 'q3'], 'q1', () => r)
    expect(next.id).not.toBe('q1')
    expect(next.id).not.toBe('q3')
  })

  it('picks among the questions left at random', () => {
    expect(nextQuestion(pool, ['q2'], 'q2', () => 0).id).toBe('q1')
    expect(nextQuestion(pool, ['q2'], 'q2', () => 0.99).id).toBe('q4')
  })

  it('after a restart, moves to any question but the one just failed', () => {
    expect(ids(pool.map((_, i) => nextQuestion(pool, [], 'q4', () => i / pool.length)))).not.toContain('q4')
  })

  it('stays on the only question of a pool of 1', () => {
    const single = [question('only')]
    expect(firstQuestion(single, ['only']).id).toBe('only')
    expect(nextQuestion(single, [], 'only').id).toBe('only')
  })
})
