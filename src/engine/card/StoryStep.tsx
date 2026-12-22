import { useEffect, useRef, type TouchEvent } from 'react'
import { Button } from '../ui'
import { Visual } from '../visuals'
import type { StoryBeat } from './beats'
import './StoryStep.css'

/** A horizontal swipe at least this long, in CSS px, turns the beat. */
const SWIPE = 40

interface StoryStepProps {
  beats: StoryBeat[]
  index: number
  /** Which way the player last moved, for the slide-in direction. */
  direction: 'forward' | 'back'
  onGo: (index: number) => void
  /** Shown on the last beat. */
  keyFact?: string
  /** The card's place, for a map inset: the level's base map, and the place's lat/lon and name. */
  place?: { mapId?: string; lat: number; lon: number; name?: string }
}

/**
 * The story step: one beat per screen, its visual above its text, the key fact on the last beat.
 * A horizontal swipe on touch turns the beat. The buttons and dots are in StoryNav, in the card's footer.
 */
export function StoryStep({ beats, index, direction, onGo, keyFact, place }: StoryStepProps) {
  const beat = beats[index]
  const last = index === beats.length - 1
  const beatRef = useRef<HTMLDivElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const shown = useRef(index)

  // A new beat starts at its top: bring it back into view if the player had scrolled past it.
  useEffect(() => {
    if (shown.current === index) return
    shown.current = index
    const el = beatRef.current
    const scroller = el?.closest('.location-card__body')
    if (el && scroller && el.getBoundingClientRect().top < scroller.getBoundingClientRect().top) {
      el.scrollIntoView?.({ block: 'start' })
    }
  }, [index])

  const onTouchStart = (event: TouchEvent) => {
    const t = event.touches[0]
    touch.current = t ? { x: t.clientX, y: t.clientY } : null
  }

  const onTouchEnd = (event: TouchEvent) => {
    const start = touch.current
    const t = event.changedTouches[0]
    touch.current = null
    if (!start || !t) return
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy) * 1.5) return
    onGo(index + (dx < 0 ? 1 : -1))
  }

  return (
    <div className="story" role="region" aria-roledescription="carousel" aria-label="Story" aria-live="polite">
      <div
        key={index}
        ref={beatRef}
        className="story__beat"
        role="group"
        aria-roledescription="slide"
        aria-label={`${index + 1} of ${beats.length}`}
        data-direction={direction}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {beat.visual && (
          <div className="story__visual">
            <Visual visual={beat.visual} alt={beat.alt ?? ''} place={place?.mapId ? { ...place, mapId: place.mapId } : undefined} />
          </div>
        )}
        <p className="story__text">{beat.text}</p>
        {last && keyFact && (
          <blockquote className="story__key-fact">
            <p>{keyFact}</p>
          </blockquote>
        )}
      </div>
    </div>
  )
}

interface StoryNavProps {
  count: number
  index: number
  onGo: (index: number) => void
  /** The forward button's label: "Next", or on the last beat the step that follows the story. */
  nextLabel: string
  onNext: () => void
}

/** The story's footer: dots that show where you are (and jump), Back, and Next or the next step. */
export function StoryNav({ count, index, onGo, nextLabel, onNext }: StoryNavProps) {
  return (
    <div className="story-nav">
      {count > 1 && (
        <div className="story-nav__dots">
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type="button"
              className="story-nav__dot"
              aria-label={`Beat ${i + 1} of ${count}`}
              aria-current={i === index ? 'step' : undefined}
              onClick={() => onGo(i)}
            />
          ))}
        </div>
      )}
      <div className="story-nav__buttons">
        {count > 1 && (
          // aria-disabled, not disabled, on the first beat: a disabled button would drop keyboard focus out of the card.
          <Button
            variant="secondary"
            size="lg"
            className="story-nav__back"
            aria-disabled={index === 0}
            onClick={() => onGo(index - 1)}
          >
            <span aria-hidden="true">←</span> <span className="story-nav__back-label">Back</span>
          </Button>
        )}
        <Button size="lg" className="story-nav__next" onClick={onNext}>
          {nextLabel} <span aria-hidden="true">→</span>
        </Button>
      </div>
    </div>
  )
}
