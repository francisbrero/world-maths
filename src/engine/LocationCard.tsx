import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { storyBeats } from './card/beats'
import { StepTabs, type StepTab } from './card/StepTabs'
import { StoryNav, StoryStep } from './card/StoryStep'
import { TryItStep } from './card/TryItStep'
import { checkAnswer } from './checkAnswer'
import { firstQuestion, nextQuestion } from './rotation'
import type { Geography } from './types'
import { Button, Chip, IconButton } from './ui'
import './LocationCard.css'

/** 'done': opened already accomplished; the question shown may not be the one the player answered. */
type Status = 'idle' | 'wrong' | 'right' | 'failed' | 'done'
type Step = 'story' | 'try' | 'challenge'

/** Options this long or shorter sit two to a row in a wide panel; longer ones get a row each. */
const SHORT_OPTION = 16
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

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
}

/**
 * The card for one geography, as a side panel (a bottom sheet on phones) in three steps behind tabs:
 * the story (a carousel of beats), Try it (the place's explorable, when it has one), then the challenge
 * (one question from its pool). Every card opens on the story, done ones too (docs/game-cards.md).
 * The player gets two tries: after the first wrong pick the card shows the hint and
 * disables that option; after the second, the options lock, `onFail` is called and a
 * button moves on to a random question not in `failedIds` (the parent records the fail).
 * Answer state lives here, so the parent should key the card by geography id.
 * Focus moves into the panel when it opens and back to what opened it when it closes.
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
}: LocationCardProps) {
  const [step, setStep] = useState<Step>('story')
  const [question, setQuestion] = useState(() =>
    firstQuestion(geography.questions, failedIds, accomplished ? undefined : currentId),
  )
  const [status, setStatus] = useState<Status>(accomplished ? 'done' : 'idle')
  const [wrongPicks, setWrongPicks] = useState<number[]>([])
  const [beat, setBeat] = useState(0)
  const [beatDirection, setBeatDirection] = useState<'forward' | 'back'>('forward')
  const [takeawayShown, setTakeawayShown] = useState(false)
  // Set by a footer action, whose button the step change removes: focus then goes to the new step.
  const focusBodyNext = useRef(false)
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
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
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
  // thing to do (another option, or Next question / Back to the map). Then bring the feedback (and the
  // hint or explanation) into view: on a phone it can sit below the fold.
  useEffect(() => {
    if (status === 'idle' || status === 'done') return
    const next =
      status === 'wrong'
        ? optionsRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')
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
    setWrongPicks([])
    setStatus('idle')
  }

  const pick = (optionIndex: number) => {
    if (checkAnswer(question, optionIndex)) {
      setStatus('right')
      onComplete(geography.id)
    } else if (wrongPicks.length === 0) {
      setWrongPicks([optionIndex])
      setStatus('wrong')
    } else {
      setWrongPicks([...wrongPicks, optionIndex])
      setStatus('failed')
      onFail?.(question.id)
    }
  }

  const optionState = (i: number) => {
    if (wrongPicks.includes(i)) return 'wrong'
    if (status === 'right' && i === question.answerIndex) return 'right'
    return 'idle'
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

  const short = question.options.every((option) => option.length <= SHORT_OPTION)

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
              <div ref={optionsRef} className="location-card__options" role="group" aria-labelledby={promptId} data-layout={short ? 'grid' : 'list'}>
                {question.options.map((option, i) => {
                  const state = optionState(i)
                  return (
                    <button
                      key={i}
                      type="button"
                      className="location-card__option"
                      data-state={state}
                      disabled={isDone || status === 'failed' || wrongPicks.includes(i)}
                      onClick={() => pick(i)}
                    >
                      <span className="location-card__letter" aria-hidden="true">
                        {state === 'wrong' ? '✕' : state === 'right' ? '✓' : LETTERS[i]}
                      </span>
                      <span>{option}</span>
                    </button>
                  )
                })}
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
