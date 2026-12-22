import { useEffect, useRef, useState } from 'react'
import { parseNumber, sameFillAnswer } from '../checkAnswer'
import type { FillQuestion as Fill } from '../types'
import { Button } from '../ui'
import { isLocked, type QuestionViewProps } from './types'

/** A short typed answer: Enter or Check submits. The keyboard is a number pad when the answer is a number. */
export function FillQuestion({ question, status, wrong, last, onAnswer, labelledBy }: QuestionViewProps<Fill>) {
  const [text, setText] = useState(() => (typeof last === 'string' ? last : ''))
  const inputRef = useRef<HTMLInputElement>(null)
  const locked = isLocked(status)
  const tried = wrong.filter((answer): answer is string => typeof answer === 'string')
  const lastWrong = tried.at(-1)
  const state = status === 'right' ? 'right' : (status === 'wrong' || status === 'failed') && lastWrong === text ? 'wrong' : 'idle'
  const canCheck = !locked && text.trim() !== '' && !tried.some((answer) => sameFillAnswer(answer, text))
  // iOS's decimal pad has no minus key, so a negative answer gets the full keyboard.
  const number = parseNumber(question.answer)
  const inputMode = number !== null && number >= 0 ? 'decimal' : 'text'

  // After a wrong try, select what was typed so the next try replaces it.
  useEffect(() => {
    if (tried.length > 0) inputRef.current?.select()
  }, [tried.length])

  return (
    <form
      className="fill-question"
      data-state={state}
      onSubmit={(event) => {
        event.preventDefault()
        if (canCheck) onAnswer(text)
      }}
    >
      <span className="fill-question__field">
        <input
          ref={inputRef}
          type="text"
          className="fill-question__input"
          inputMode={inputMode}
          enterKeyHint="done"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-labelledby={labelledBy}
          aria-invalid={state === 'wrong' || undefined}
          value={text}
          disabled={locked}
          onChange={(event) => setText(event.target.value)}
        />
        {(state === 'wrong' || state === 'right') && (
          <span className="fill-question__mark" aria-hidden="true">
            {state === 'right' ? '✓' : '✕'}
          </span>
        )}
      </span>
      {!locked && (
        <Button type="submit" className="question__check" disabled={!canCheck}>
          Check
        </Button>
      )}
    </form>
  )
}
