import { useId, useState } from 'react'
import { checkAnswer } from './checkAnswer'
import type { Geography } from './types'
import './LocationCard.css'

type Status = 'idle' | 'wrong' | 'right' | 'failed'

interface LocationCardProps {
  geography: Geography
  onComplete: (geographyId: string) => void
  /** Called once when the player has used both tries on a question without the right answer. */
  onFail?: (questionId: string) => void
  onClose: () => void
  /** Open the card already answered, e.g. when the player reopens a done geography. */
  accomplished?: boolean
}

/**
 * The card for one geography: its history and its first question.
 * The player gets two tries: after the first wrong pick the card shows the hint and
 * disables that option; after the second, the options lock and `onFail` is called.
 * Answer state lives here, so the parent should key the card by geography id.
 */
export function LocationCard({ geography, onComplete, onFail, onClose, accomplished = false }: LocationCardProps) {
  const [status, setStatus] = useState<Status>(accomplished ? 'right' : 'idle')
  const [wrongPick, setWrongPick] = useState<number | null>(null)
  const titleId = useId()
  const { card } = geography
  const question = geography.questions[0]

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
      data-state={status === 'right' ? 'accomplished' : undefined}
    >
      <button type="button" className="location-card__close" onClick={onClose}>
        Close
      </button>
      {status === 'right' && (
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
                disabled={status === 'right' || status === 'failed' || i === wrongPick}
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
        </div>
      )}
    </section>
  )
}
