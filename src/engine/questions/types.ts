import type { Answer } from '../checkAnswer'
import type { Question } from '../types'

/**
 * Where the challenge is. idle: not answered yet. wrong: one wrong try, one left. failed: two wrong tries.
 * right: answered right. done: opened already accomplished; the question shown may not be the one answered.
 */
export type ChallengeStatus = 'idle' | 'wrong' | 'right' | 'failed' | 'done'

/** What the challenge step gives the component for one question type. */
export interface QuestionViewProps<Q extends Question = Question> {
  question: Q
  status: ChallengeStatus
  /** The wrong answers given so far, oldest first. */
  wrong: Answer[]
  /**
   * The last answer given, right or wrong. The answer area starts from it, so the player's
   * answer is still there after a trip back to the story.
   */
  last?: Answer
  /** Called with the player's answer when they pick, tap or press Check. The card decides if it's right. */
  onAnswer: (answer: Answer) => void
  /** Id of the prompt's element: the accessible name of the answer area. */
  labelledBy: string
}

/** No more answers: right, failed, or opened done. */
export const isLocked = (status: ChallengeStatus): boolean => status === 'right' || status === 'failed' || status === 'done'
