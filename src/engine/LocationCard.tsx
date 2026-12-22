import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { storyBeats } from './card/beats'
import { StepTabs, type StepTab } from './card/StepTabs'
import { StoryNav, StoryStep } from './card/StoryStep'
import { TryItStep } from './card/TryItStep'
import { checkAnswer, type Answer } from './checkAnswer'
import { QuestionInput } from './questions/QuestionInput'
import type { ChallengeStatus } from './questions/types'
import { firstQuestion, nextQuestion } from './rotation'
import type { Geography } from './types'
import { Button, Chip, IconButton } from './ui'
import './LocationCard.css'

type Status = ChallengeStatus
type Step = 'story' | 'try' | 'challenge'

interface LocationCardProps {
  geography: Geography
  /** The level's title, shown as a chip beside the date. */
  levelTitle?: string
  /** The level's base map, for a story beat's map inset. */
  mapId?: string
  onComplete: (geographyId: string) => void
  /** Called once when the player has used both tries on a question without the right answer. */
  onFail?: (questionId: string) => void
  /** Ids of the questions failed here since the card last restarted. The card never shows them. */
  failedIds?: string[]
  /** The question the card was on when last closed. Shown again unless failed since or the card is accomplished. */
  currentId?: string
  /** Called with the id of the question the card moves to after a fail, so the parent can save it. */
  onQuestionChange?: (questionId: string) => void
  /** Called by the close button, Escape, a tap outside the sheet on phones, and "Back to the map". */
  onClose: () => void
  /** Open the card already answered, e.g. when the player reopens a done geography. */
  accomplished?: boolean
  /**
   * Where focus goes back to on close: the pin that opened the card. Without it the card uses whatever
   * had focus when it opened, which misses the pin in Safari, where a click doesn't focus a button.
   */
  opener?: HTMLElement | null
}

/**
 * The card for one geography, as a side panel (a bottom sheet on phones) in three steps behind tabs:
 * the story (a carousel of beats), Try it (the place's explorable, when it has one), then the challenge
 * (one question from its pool). Every card opens on the story, done ones too (docs/game-cards.md).
 * The player gets two tries at a question of any type (questions/): after the first wrong
 * answer the card shows the hint; after the second, the answer area locks, `onFail` is called
 * and a button moves on to a random question not in `failedIds` (the parent records the fail).
 * Answer state lives here, so the parent should key the card by geography id.
 * Focus moves into the panel when it opens and back to what opened it (`opener`) when it closes.
 */
export function LocationCard({
  geography,
  levelTitle,
  mapId,
  onComplete,
  onFail,
  onClose,
  failedIds = [],
  currentId,
  onQuestionChange,
  accomplished = false,
  opener: openerProp = null,
}: LocationCardProps) {
  const [step, setStep] = useState<Step>('story')
  const [question, setQuestion] = useState(() =>
    firstQuestion(geography.questions, failedIds, accomplished ? undefined : currentId),
  )
  const [status, setStatus] = useState<Status>(accomplished ? 'done' : 'idle')
  // The answers given to this question, oldest first: wrong ones, then the right one if any.
  const [answers, setAnswers] = useState<Answer[]>([])
  // Counts moves to a question, so "Try again" on the same question starts its answer area afresh.
  const [attempt, setAttempt] = useState(0)
  const [beat, setBeat] = useState(0)
  const [beatDirection, setBeatDirection] = useState<'forward' | 'back'>('forward')
  const [takeawayShown, setTakeawayShown] = useState(false)
  // Set by a footer action, whose button the step change removes: focus then goes to the new step.
  const focusBodyNext = useRef(false)
  // The opener as it was when the card opened: the card is keyed by geography, so it never changes.
  const openerOnOpen = useRef(openerProp)
  const titleId = useId()
  const promptId = useId()
  const tabsId = useId()
  const panelId = `${tabsId}-panel`
  const tabId = (s: Step) => `${tabsId}-${s}`
  const panelRef = useRef<HTMLElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const feedbackRef = useRef<HTMLDivElement>(null)
  const optionsRef = useRef<HTMLDivElement>(null)
  const footerRef = useRef<HTMLDivElement>(null)
  const { card, explorable } = geography
  const isDone = status === 'right' || status === 'done'
  const beats = storyBeats(card)
  const steps: StepTab<Step>[] = [
    { id: 'story', label: 'Story' },
    ...(explorable ? [{ id: 'try' as const, label: 'Try it' }] : []),
    { id: 'challenge', label: 'Challenge' },
  ]

  // Focus into the panel on open, and back to what opened it (the pin) on close,
  // unless the player has since moved focus elsewhere, e.g. to another pin.
  useEffect(() => {
    const opener = openerOnOpen.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
    const panel = panelRef.current
    panel?.focus()
    return () => {
      const active = document.activeElement
      const focusLost = !active || active === document.body || panel?.contains(active)
      if (focusLost && opener?.isConnected) opener.focus()
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  // After a footer action moves the step, the button that was pressed is gone: put focus at the top
  // of the new step. A tab keeps focus, as tabs do.
  useEffect(() => {
    if (!focusBodyNext.current) return
    focusBodyNext.current = false
    bodyRef.current?.focus()
  }, [step])

  // After a pick the picked tile is disabled, so focus would fall to the page: move it to the next
  // thing to do (another option, the input or slider to try again, or Next question / Back to the
  // map). Then bring the feedback (and the hint or explanation) into view: on a phone it can sit
  // below the fold.
  useEffect(() => {
    if (status === 'idle' || status === 'done') return
    const next =
      status === 'wrong'
        ? optionsRef.current?.querySelector<HTMLElement>('button:not(:disabled), input:not(:disabled)')
        : footerRef.current?.querySelector<HTMLButtonElement>('button')
    next?.focus({ preventScroll: true })
    const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    feedbackRef.current?.scrollIntoView?.({ block: 'nearest', behavior: smooth ? 'smooth' : 'auto' })
  }, [status])

  const goTo = (next: Step, focusBody = false) => {
    focusBodyNext.current = focusBody && next !== step
    setStep(next)
  }

  const goToBeat = (index: number) => {
    const to = Math.max(0, Math.min(beats.length - 1, index))
    if (to === beat) return
    setBeatDirection(to > beat ? 'forward' : 'back')
    setBeat(to)
  }

  // Left and right arrows turn the story's beats, unless focus is on the tabs (which use them too).
  const onKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (step !== 'story' || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
    // Alt+Left and Cmd+Left are the browser's Back: leave them alone.
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.target instanceof Element && event.target.closest('[role="tablist"], input, textarea, select')) return
    event.preventDefault()
    goToBeat(beat + (event.key === 'ArrowRight' ? 1 : -1))
  }

  const moveOn = () => {
    const next = nextQuestion(geography.questions, failedIds, question.id)
    setQuestion(next)
    onQuestionChange?.(next.id)
    setAnswers([])
    setAttempt(attempt + 1)
    setStatus('idle')
  }

  const answer = (given: Answer) => {
    if (status !== 'idle' && status !== 'wrong') return
    setAnswers([...answers, given])
    if (checkAnswer(question, given)) {
      setStatus('right')
      onComplete(geography.id)
    } else if (answers.length === 0) {
      setStatus('wrong')
    } else {
      setStatus('failed')
      onFail?.(question.id)
    }
  }

  const challengeLabel = isDone ? 'See the challenge' : 'Take the challenge'
  let footer: ReactNode = null
  if (step === 'story') {
    const lastBeat = beat === beats.length - 1
    footer = (
      <StoryNav
        count={beats.length}
        index={beat}
        onGo={goToBeat}
        nextLabel={!lastBeat ? 'Next' : explorable ? 'Try it' : challengeLabel}
        onNext={!lastBeat ? () => goToBeat(beat + 1) : () => goTo(explorable ? 'try' : 'challenge', true)}
      />
    )
  } else if (step === 'try') {
    footer = (
      <Button size="lg" className="location-card__action" onClick={() => goTo('challenge', true)}>
        {challengeLabel}
        <span aria-hidden="true">→</span>
      </Button>
    )
  } else if (isDone) {
    footer = (
      <Button size="lg" className="location-card__action" onClick={onClose}>
        Back to the map
      </Button>
    )
  } else if (status === 'failed') {
    footer = (
      <Button size="lg" className="location-card__action" onClick={moveOn}>
        {geography.questions.length > 1 ? 'Next question' : 'Try again'}
      </Button>
    )
  }


  return (
    <>
      <div className="location-card__scrim" aria-hidden="true" onClick={onClose} />
      <section
        ref={panelRef}
        tabIndex={-1}
        className="location-card"
        role="dialog"
        aria-labelledby={titleId}
        data-state={isDone ? 'accomplished' : undefined}
        data-step={step}
        onKeyDown={onKeyDown}
      >
        <div className="location-card__bar">
          <StepTabs steps={steps} current={step} onSelect={(s) => goTo(s)} tabId={tabId} panelId={panelId} />
          <IconButton label="Close" className="location-card__close" onClick={onClose}>
            <svg viewBox="0 0 24 24">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </IconButton>
        </div>
        <div
          key={step}
          ref={bodyRef}
          tabIndex={-1}
          className="location-card__body"
          role="tabpanel"
          id={panelId}
          aria-labelledby={tabId(step)}
        >
          <header className="location-card__header">
            <p className="location-card__eyebrow">{geography.name}</p>
            <h2 id={titleId} className="location-card__title">
              {card.title}
            </h2>
            <div className="location-card__chips">
              <Chip>{card.date}</Chip>
              {levelTitle && <Chip tone="accent">{levelTitle}</Chip>}
              {isDone && (
                <p className="location-card__stamp" role="img" aria-label="Accomplished">
                  ✓ Accomplished
                </p>
              )}
            </div>
          </header>

          {step === 'story' ? (
            <StoryStep
              beats={beats}
              index={beat}
              direction={beatDirection}
              onGo={goToBeat}
              keyFact={card.keyFact}
              place={{ mapId, lat: geography.lat, lon: geography.lon, name: geography.name }}
            />
          ) : step === 'try' && explorable ? (
            <TryItStep explorable={explorable} revealed={takeawayShown} onReveal={() => setTakeawayShown(true)} />
          ) : (
            <div className="location-card__challenge">
              <p className="location-card__kicker">The challenge</p>
              <p id={promptId} className="location-card__prompt">
                {question.prompt}
              </p>
              <div ref={optionsRef} className="location-card__answer">
                <QuestionInput
                  key={attempt}
                  question={question}
                  status={status}
                  wrong={status === 'right' ? answers.slice(0, -1) : answers}
                  last={answers.at(-1)}
                  onAnswer={answer}
                  labelledBy={promptId}
                />
              </div>
              <div ref={feedbackRef} className="location-card__feedback">
                <p role="status" className="location-card__status" data-tone={status}>
                  {status === 'wrong' && 'Not quite, try again.'}
                  {status === 'failed' && 'No tries left.'}
                  {status === 'right' && 'Correct!'}
                </p>
                {status === 'wrong' && question.hint && (
                  <p className="location-card__hint">{`Hint: ${question.hint}`}</p>
                )}
                {status === 'right' && question.explanation && (
                  <p className="location-card__explanation">{question.explanation}</p>
                )}
              </div>
            </div>
          )}
        </div>
        {footer && (
          <div ref={footerRef} className="location-card__footer">
            {footer}
          </div>
        )}
      </section>
    </>
  )
}
