import { useId, useRef, useState } from 'react'
import { Button } from '../../ui'
import { Placeholder } from '../Placeholder'
import type { ExplorableProps } from '../types'
import { NumberLine } from './NumberLine'
import {
  OPERATIONS,
  apply,
  defaultExample,
  equation,
  sentence,
  signed,
  words,
  type Operation,
  type SignedNumbersParams,
  type Step,
} from './signed'
import { validateSignedNumbers } from './validate'
import './SignedNumbers.css'

const OPERATION_LABEL: Record<Operation, string> = { add: 'Add', subtract: 'Take away', multiply: 'Multiply by' }

export function SignedNumbers({ params, mode, onInteract }: ExplorableProps) {
  if (validateSignedNumbers(params)) return <Placeholder params={params} mode={mode} />
  const typed = params as unknown as SignedNumbersParams
  if (mode === 'figure') {
    const example = typed.example ?? defaultExample(typed.range)
    return (
      <div className="signed-numbers" data-mode="figure">
        <NumberLine
          range={typed.range}
          value={apply(example.start, example.operation, example.amount)}
          hop={example}
          caption={equation(example)}
          figure
        />
      </div>
    )
  }
  return <SignedNumbersPlay params={typed} onInteract={onInteract} />
}

function SignedNumbersPlay({ params, onInteract }: { params: SignedNumbersParams; onInteract?: () => void }) {
  const [min, max] = params.range
  const operations = params.operations ?? [...OPERATIONS]
  // Multiplying zero only ever gives zero, so a multiply-only line starts at 1.
  const start = params.start ?? (operations.length === 1 && operations[0] === 'multiply' ? 1 : 0)
  const limit = Math.min(10, max - min)
  const [value, setValue] = useState(start)
  const [operation, setOperation] = useState<Operation>(operations[0])
  const [amount, setAmount] = useState(Math.max(-limit, -2))
  const [last, setLast] = useState<Step | null>(null)
  const [hops, setHops] = useState(0)
  const interacted = useRef(false)
  const amountId = useId()

  const pending: Step = { start: value, operation, amount }
  const result = apply(value, operation, amount)
  const fits = result >= min && result <= max

  const work = () => {
    if (!fits) return
    if (!interacted.current) {
      interacted.current = true
      onInteract?.()
    }
    setLast(pending)
    setValue(result)
    setHops((n) => n + 1)
  }

  const reset = () => {
    setValue(start)
    setLast(null)
  }

  return (
    <div className="signed-numbers" data-mode="interactive">
      <NumberLine range={params.range} value={value} hop={last} hopKey={hops} />
      <div className="signed-numbers__readout" aria-live="polite">
        {last ? (
          <>
            <p className="signed-numbers__equation">{equation(last)}</p>
            <p className="signed-numbers__sentence">{sentence(last)}</p>
          </>
        ) : (
          <>
            <p className="signed-numbers__equation">{signed(value)}</p>
            <p className="signed-numbers__sentence">You start with {words(value)}.</p>
          </>
        )}
      </div>
      <div className="signed-numbers__controls">
        {operations.length > 1 && (
          <div className="signed-numbers__operations" role="group" aria-label="Operation">
            {operations.map((op) => (
              <Button
                key={op}
                size="sm"
                variant={op === operation ? 'primary' : 'secondary'}
                aria-pressed={op === operation}
                onClick={() => setOperation(op)}
              >
                {OPERATION_LABEL[op]}
              </Button>
            ))}
          </div>
        )}
        <div className="signed-numbers__amount">
          <label htmlFor={amountId}>
            {operations.length === 1 ? `${OPERATION_LABEL[operation]}: ` : 'Amount: '}
            <strong>
              {signed(amount)}, {words(amount)}
            </strong>
          </label>
          <input
            id={amountId}
            type="range"
            min={-limit}
            max={limit}
            step={1}
            value={amount}
            aria-valuetext={`${signed(amount)}, ${words(amount)}`}
            onChange={(event) => setAmount(Number(event.target.value))}
          />
        </div>
        <div className="signed-numbers__actions">
          <Button disabled={!fits} onClick={work}>
            Work out {equation(pending, false)}
          </Button>
          <Button variant="ghost" size="sm" disabled={value === start && last === null} onClick={reset}>
            Start again
          </Button>
        </div>
        {!fits && <p className="signed-numbers__note">The answer, {signed(result)}, is off this line. Try a smaller amount.</p>}
      </div>
    </div>
  )
}
