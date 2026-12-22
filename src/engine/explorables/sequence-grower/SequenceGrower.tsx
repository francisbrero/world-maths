import { useRef, useState, type ReactNode } from 'react'
import { Button, Chip } from '../../ui'
import { Placeholder } from '../Placeholder'
import type { ExplorableProps } from '../types'
import { WIDTH, picture } from './pictures'
import {
  bernoulliNumbers,
  fibonacci,
  formatFraction,
  nonzeroBernoulliIndexes,
  partitionCount,
  pascalRows,
  primes,
  type SequenceKind,
} from './sequences'
import { validateSequenceGrower } from './validate'

const FIGURE_HEIGHT = (WIDTH * 2) / 3
import './SequenceGrower.css'

interface Readout {
  /** The newest term, said in words. */
  title: ReactNode
  /** The terms so far, for the chips; the last is the newest. */
  chips: string[]
  rule: ReactNode
}

function readout(kind: SequenceKind, shown: number): Readout {
  switch (kind) {
    case 'fibonacci': {
      const terms = fibonacci(shown)
      const last = terms[shown - 1]
      return {
        title: shown < 3 ? `Term ${shown}: ${last}` : `Term ${shown}: ${terms[shown - 3]} + ${terms[shown - 2]} = ${last}`,
        chips: terms.map(String),
        rule: 'Each term is the sum of the two before it.',
      }
    }
    case 'pascal': {
      const row = pascalRows(shown)[shown - 1]
      return {
        title: `Row ${shown - 1} adds up to ${row.reduce((a, b) => a + b, 0)}`,
        chips: row.map(String),
        rule: 'Each number is the sum of the two above it.',
      }
    }
    case 'partitions': {
      const counts = Array.from({ length: shown }, (_, i) => partitionCount(i + 1))
      const ways = counts[shown - 1]
      return {
        title: `${shown} can be written as a sum in ${ways} ${ways === 1 ? 'way' : 'ways'}`,
        chips: counts.map(String),
        rule: 'Order doesn’t count: 3 + 1 and 1 + 3 are the same way.',
      }
    }
    case 'bernoulli': {
      const indexes = nonzeroBernoulliIndexes(shown)
      const values = bernoulliNumbers(indexes[shown - 1])
      const chips = indexes.map((index) => formatFraction(values[index]))
      return {
        title: (
          <>
            B<sub>{indexes[shown - 1]}</sub> = {chips[shown - 1]}
          </>
        ),
        chips,
        rule: (
          <>
            B<sub>3</sub>, B<sub>5</sub>, B<sub>7</sub> and every later odd one are 0, so they are skipped.
          </>
        ),
      }
    }
    case 'primes': {
      const found = primes(shown)
      return {
        title: `Prime number ${shown} is ${found[shown - 1]}`,
        chips: found.map(String),
        rule: 'A prime can only be divided evenly by 1 and by itself.',
      }
    }
  }
}

export function SequenceGrower({ params, mode, onInteract }: ExplorableProps) {
  if (validateSequenceGrower(params)) return <Placeholder params={params} mode={mode} />
  return (
    <SequenceGrowerView
      kind={params.sequence as SequenceKind}
      terms={params.terms as number}
      interactive={mode === 'interactive'}
      onInteract={onInteract}
    />
  )
}

function SequenceGrowerView({
  kind,
  terms,
  interactive,
  onInteract,
}: {
  kind: SequenceKind
  terms: number
  interactive: boolean
  onInteract?: () => void
}) {
  const [step, setStep] = useState(1)
  const interacted = useRef(false)
  const shown = interactive ? step : terms
  const drawing = picture(kind, shown, terms)

  const go = (next: number) => {
    if (!interacted.current) {
      interacted.current = true
      onInteract?.()
    }
    setStep(Math.max(1, Math.min(terms, next)))
  }

  const svg = interactive ? (
    <svg
      className="sequence-grower__svg"
      viewBox={`0 0 ${WIDTH} ${drawing.height}`}
      data-sequence={kind}
      role="img"
      aria-label={drawing.description}
    >
      {drawing.content}
    </svg>
  ) : (
    // A figure is 3:2, the shape of the figure frame, with the picture centred in it.
    <svg className="sequence-grower__svg" viewBox={`0 0 ${WIDTH} ${FIGURE_HEIGHT}`} data-sequence={kind} aria-hidden="true">
      <svg width={WIDTH} height={FIGURE_HEIGHT} viewBox={`0 0 ${WIDTH} ${drawing.height}`}>
        {drawing.content}
      </svg>
    </svg>
  )

  if (!interactive) {
    return (
      <div className="sequence-grower" data-mode="figure">
        {svg}
      </div>
    )
  }

  const { title, chips, rule } = readout(kind, shown)
  return (
    <div className="sequence-grower" data-mode="interactive">
      {svg}
      <p className="sequence-grower__title" aria-live="polite">
        {title}
      </p>
      <ol className="sequence-grower__chips" aria-label="Terms so far">
        {chips.map((chip, i) => (
          <li key={i}>
            <Chip tone={i === chips.length - 1 ? 'accent' : 'neutral'}>{chip}</Chip>
          </li>
        ))}
      </ol>
      <p className="sequence-grower__rule">{rule}</p>
      <div className="sequence-grower__controls">
        <Button variant="secondary" size="sm" disabled={shown === 1} onClick={() => go(shown - 1)}>
          Back
        </Button>
        <Button size="sm" disabled={shown === terms} onClick={() => go(shown + 1)}>
          Next term
        </Button>
        <span className="sequence-grower__count">
          {shown} of {terms}
        </span>
      </div>
    </div>
  )
}
