import type { FillQuestion, Question } from './types'

/**
 * A player's answer: an option's index (choice), the items in the order given (order),
 * the slider value (estimate), the text typed (fill) or the id of the spot tapped (tap).
 */
export type Answer = number | string | string[]

/** True when `answer` is right for `question`. An answer of the wrong shape for the type is wrong. */
export function checkAnswer(question: Question, answer: Answer): boolean {
  switch (question.type) {
    case 'order':
      return Array.isArray(answer) && answer.length === question.items.length && question.items.every((item, i) => answer[i] === item)
    case 'estimate': {
      // Slider values are sums of steps, so allow for floating-point error (0.1 + 0.2 is not 0.3),
      // never as much as a millionth of a step.
      const slack = Math.min(1e-9 * Math.max(1, Math.abs(question.answer)), question.step * 1e-6)
      return typeof answer === 'number' && Math.abs(answer - question.answer) <= question.tolerance + slack
    }
    case 'fill':
      return typeof answer === 'string' && fillMatches(question, answer)
    case 'tap':
      return answer === question.answerId
    default:
      return answer === question.answerIndex
  }
}

/** Plain decimals, signed, with an optional leading or trailing point: "3", "-2.5", ".5", "5.". */
const DECIMAL = /^[+-]?(\d+\.?\d*|\.\d+)$/
/** Thousands grouped by commas or spaces, in threes: "1,000,000", "12 345.6". */
const GROUPED = /^[+-]?\d{1,3}([,\s]\d{3})+(\.\d+)?$/

/**
 * The number `text` writes, or null when it isn't a plain number. Accepts a sign (also "−"),
 * a decimal point and thousands groups. Fractions, decimal commas and exponents are not numbers here.
 */
export function parseNumber(text: string): number | null {
  const t = text.trim().replace(/\u2212/g, '-')
  const plain = GROUPED.test(t) ? t.replace(/[,\s]/g, '') : t
  return DECIMAL.test(plain) ? Number(plain) : null
}

/** Text as compared by fill questions: Unicode-normalised, trimmed, inner spaces collapsed, lower case. */
export function normalizeText(text: string): string {
  return text.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()
}

/** Whether two fill answers are the same: as numbers when both are numbers, else as normalised text. */
export function sameFillAnswer(a: string, b: string): boolean {
  const [x, y] = [parseNumber(a), parseNumber(b)]
  return x !== null && y !== null ? x === y : normalizeText(a) === normalizeText(b)
}

function fillMatches(question: FillQuestion, typed: string): boolean {
  return [question.answer, ...(question.accept ?? [])].some((right) => sameFillAnswer(right, typed))
}
