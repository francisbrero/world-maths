import type { Question } from './types'

/** True when `optionIndex` is the question's right answer. */
export function checkAnswer(question: Question, optionIndex: number): boolean {
  return optionIndex === question.answerIndex
}
