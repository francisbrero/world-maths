import type { CSSProperties } from 'react'
import { getExplorable } from '../explorables'
import type { TapQuestion as Tap } from '../types'
import { isLocked, type QuestionViewProps } from './types'

/**
 * Tap the right spot: the widget's still figure in a 3:2 frame (as in a story beat), with a button
 * over each hotspot at x (percent of the frame's width) and y (percent of its height), from the
 * top left, r across in percent of its width. Tapping a spot answers; a wrong spot is disabled,
 * like a wrong choice tile.
 */
export function TapQuestion({ question, status, wrong, onAnswer, labelledBy }: QuestionViewProps<Tap>) {
  const { component: Figure } = getExplorable(question.figure.widget)
  const locked = isLocked(status)
  const stateOf = (id: string) => {
    if (wrong.includes(id)) return 'wrong'
    if (status === 'right' && id === question.answerId) return 'right'
    return 'idle'
  }

  return (
    <div className="tap-question" role="group" aria-labelledby={labelledBy}>
      <div className="tap-question__figure">
        <div className="tap-question__art">
          <Figure mode="figure" params={question.figure.params} />
        </div>
        {question.hotspots.map((spot) => {
          const state = stateOf(spot.id)
          const place = { '--x': `${spot.x}%`, '--y': `${spot.y}%`, '--d': `${spot.r * 2}%` } as CSSProperties
          return (
            <button
              key={spot.id}
              type="button"
              className="tap-question__spot"
              aria-label={spot.label}
              title={state === 'idle' ? undefined : spot.label}
              data-state={state}
              disabled={locked || wrong.includes(spot.id)}
              style={place}
              onClick={() => onAnswer(spot.id)}
            >
              <span aria-hidden="true">{state === 'wrong' ? '✕' : state === 'right' ? '✓' : ''}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
