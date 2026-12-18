import { useId, useState } from 'react'
import { checkAnswer } from './checkAnswer'
import { firstQuestion, nextQuestion } from './rotation'
import type { Geography } from './types'
import './LocationCard.css'

/** 'done': opened already accomplished; the question shown may not be the one the player answered. */
type Status = 'idle' | 'wrong' | 'right' | 'failed' | 'done'

interface LocationCardProps {
  geography: Geography
  onComplete: (geographyId: string) => void
  /** Called once when the player has used both tries on a question without the right answer. */
  onFail?: (questionId: string) => void
  /** Ids of the questions failed here since the card last restarted. The card never shows them. */
  failedIds?: string[]
  /** The question the card was on when last closed. Shown again unless failed since or the card is accomplished. */
  currentId?: string
  /** Called with the id of the question the card moves to after a fail, so the parent can save it. */
  onQuestionChange?: (questionId: string) => void
  onClose: () => void
  /** Open the card already answered, e.g. when the player reopens a done geography. */
  accomplished?: boolean
}

/**
 * The card for one geography: its history and one question from its pool.
 * The player gets two tries: after the first wrong pick the card shows the hint and
 * disables that option; after the second, the options lock, `onFail` is called and a
 * button moves on to a random question not in `failedIds` (the parent records the fail).
 * Answer state lives here, so the parent should key the card by geography id.
 */
export function LocationCard({
  geography,
  onComplete,
  onFail,
  onClose,
  failedIds = [],
  currentId,
  onQuestionChange,
  accomplished = false,
}: LocationCardProps) {
  const [question, setQuestion] = useState(() =>
    firstQuestion(geography.questions, failedIds, accomplished ? undefined : currentId),
  )
  const [status, setStatus] = useState<Status>(accomplished ? 'done' : 'idle')
  const [wrongPick, setWrongPick] = useState<number | null>(null)
  const titleId = useId()
  const { card } = geography
  const isDone = status === 'right' || status === 'done'

  const moveOn = () => {
    const next = nextQuestion(geography.questions, failedIds, question.id)
    setQuestion(next)
    onQuestionChange?.(next.id)
    setWrongPick(null)
    setStatus('idle')
  }

  const pick = (optionIndex: number) => {
    if (checkAnswer(question, optionIndex)) {
      setStatus('right')
      onComplete(geography.id)
    } else if (wrongPick === null) {
      setWrongPick(optionIndex)
      setStatus('wrong')
    } else {
      setStatus('failed')
      onFail?.(question.id)
    }
  }

  return (
    <section
      className="location-card"
      role="dialog"
      aria-labelledby={titleId}
      data-state={isDone ? 'accomplished' : undefined}
    >
      <button type="button" className="location-card__close" onClick={onClose}>
        Close
      </button>
      {isDone && (
        <p className="location-card__stamp" role="img" aria-label="Accomplished">
          ✓ Accomplished
        </p>
      )}
      <h2 id={titleId}>{card.title}</h2>
      <p className="location-card__date">{card.date}</p>
      {card.history.map((paragraph, i) => (
        <p key={i}>{paragraph}</p>
      ))}
      {question && (
        <div className="location-card__question">
          <p>{question.prompt}</p>
          <div className="location-card__options">
            {question.options.map((option, i) => (
              <button
                key={i}
                type="button"
                disabled={isDone || status === 'failed' || i === wrongPick}
                onClick={() => pick(i)}
              >
                {option}
              </button>
            ))}
          </div>
          <p role="status">
            {status === 'wrong' && 'Not quite, try again.'}
            {status === 'failed' && 'No tries left.'}
            {status === 'right' && 'Correct!'}
          </p>
          {status === 'wrong' && question.hint && <p className="location-card__hint">Hint: {question.hint}</p>}
          {status === 'failed' && (
            <button type="button" className="location-card__next" onClick={moveOn}>
              {geography.questions.length > 1 ? 'Next question' : 'Try again'}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
