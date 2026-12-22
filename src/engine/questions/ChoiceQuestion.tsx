import type { ChoiceQuestion as Choice } from '../types'
import { isLocked, type QuestionViewProps } from './types'

/** Options this long or shorter sit two to a row in a wide panel; longer ones get a row each. */
const SHORT_OPTION = 16
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** Multiple choice: one tile per option; a wrong pick disables that tile. Styled in LocationCard.css. */
export function ChoiceQuestion({ question, status, wrong, onAnswer, labelledBy }: QuestionViewProps<Choice>) {
  const short = question.options.every((option) => option.length <= SHORT_OPTION)
  const stateOf = (i: number) => {
    if (wrong.includes(i)) return 'wrong'
    if (status === 'right' && i === question.answerIndex) return 'right'
    return 'idle'
  }

  return (
    <div className="location-card__options" role="group" aria-labelledby={labelledBy} data-layout={short ? 'grid' : 'list'}>
      {question.options.map((option, i) => {
        const state = stateOf(i)
        return (
          <button
            key={i}
            type="button"
            className="location-card__option"
            data-state={state}
            disabled={isLocked(status) || wrong.includes(i)}
            onClick={() => onAnswer(i)}
          >
            <span className="location-card__letter" aria-hidden="true">
              {state === 'wrong' ? '✕' : state === 'right' ? '✓' : LETTERS[i]}
            </span>
            <span>{option}</span>
          </button>
        )
      })}
    </div>
  )
}
