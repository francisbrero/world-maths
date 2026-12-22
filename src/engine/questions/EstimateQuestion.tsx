import { useState, type CSSProperties } from 'react'
import type { EstimateQuestion as Estimate } from '../types'
import { Button } from '../ui'
import { formatValue, percentOf, rightRange, snap, startValue } from './estimate'
import { isLocked, type QuestionViewProps } from './types'

/**
 * Estimate on a slider: the value and unit shown large, a Check button, a mark on the track for
 * each wrong try, and once right, where the answer was and the band that counted as right.
 */
export function EstimateQuestion({ question, status, wrong, last, onAnswer, labelledBy }: QuestionViewProps<Estimate>) {
  const [value, setValue] = useState(() => (typeof last === 'number' ? last : startValue(question)))
  const locked = isLocked(status)
  const guesses = wrong.filter((answer): answer is number => typeof answer === 'number')
  const lastWrong = guesses.at(-1)
  const state = status === 'right' ? 'right' : (status === 'wrong' || status === 'failed') && value === lastWrong ? 'wrong' : 'idle'
  const shown = formatValue(question, value)
  const at = (v: number) => ({ '--at': `${percentOf(question, v)}%` }) as CSSProperties
  // The slider values that counted as right.
  const [low, high] = rightRange(question)
  const band = { '--from': `${percentOf(question, low)}%`, '--to': `${percentOf(question, high)}%` } as CSSProperties

  return (
    <div className="estimate-question" data-state={state}>
      <p className="estimate-question__value" aria-hidden="true">
        {shown}
      </p>
      <input
        type="range"
        className="estimate-question__slider"
        min={question.min}
        max={question.max}
        step={question.step}
        value={value}
        aria-labelledby={labelledBy}
        aria-valuetext={shown}
        disabled={locked}
        style={{ ...at(value), ...(status === 'right' ? band : {}) }}
        onChange={(event) => setValue(snap(question, Number(event.target.value)))}
      />
      <div className="estimate-question__track" aria-hidden="true">
        {guesses.map((guess, i) => (
          <span key={i} className="estimate-question__mark" data-kind="wrong" style={at(guess)}>
            ✕
          </span>
        ))}
        {status === 'right' && (
          <span className="estimate-question__mark" data-kind="answer" style={at(question.answer)}>
          </span>
        )}
      </div>
      <div className="estimate-question__ends" aria-hidden="true">
        <span>{formatValue(question, question.min)}</span>
        <span>{formatValue(question, question.max)}</span>
      </div>
      {status === 'right' && (
        <p className="estimate-question__reveal">
          The answer: <strong>{formatValue(question, question.answer)}</strong>
          {low < high && `. Anything from ${formatValue(question, low)} to ${formatValue(question, high)} counted.`}
        </p>
      )}
      {!locked && (
        <Button className="question__check" disabled={guesses.includes(value)} onClick={() => onAnswer(value)}>
          Check
        </Button>
      )}
    </div>
  )
}
