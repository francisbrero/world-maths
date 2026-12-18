import type { Question } from './types'

/**
 * The question a card opens on: `currentId` when it is in the pool and not failed,
 * else the first one in the pool not failed yet, else the first one.
 */
export function firstQuestion(questions: Question[], failedIds: string[], currentId?: string): Question {
  const current = questions.find((q) => q.id === currentId && !failedIds.includes(q.id))
  return current ?? questions.find((q) => !failedIds.includes(q.id)) ?? questions[0]
}

/**
 * A random question from the pool that isn't failed and isn't `currentId`. When
 * none is left, any question but `currentId`; with a pool of 1, that question.
 */
export function nextQuestion(
  questions: Question[],
  failedIds: string[],
  currentId: string,
  random: () => number = Math.random,
): Question {
  const others = questions.filter((q) => q.id !== currentId)
  const fresh = others.filter((q) => !failedIds.includes(q.id))
  const pool = fresh.length > 0 ? fresh : others.length > 0 ? others : questions
  return pool[Math.floor(random() * pool.length)]
}
