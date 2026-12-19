import { useCallback, useEffect, useRef, useState } from 'react'
import { isLevelComplete, isLevelUnlocked, type Progress } from './progress'
import type { Level } from './types'
import { IconButton } from './ui'
import './Timeline.css'

export interface TimelineProps {
  /** Every level, in play order. */
  levels: Level[]
  progress: Progress
  /** Index of the level on screen. */
  currentIndex: number
  /** Called with the index of an unlocked level the player picked. */
  onSelect: (index: number) => void
}

/** Pixels per line, for wheels that report `deltaMode` 1 (lines). */
const LINE_HEIGHT = 16
/** Scroll positions this close to an end count as the end, for subpixel widths. */
const EDGE_SLACK = 1

/** Which ends of the strip have stops scrolled out of view. */
interface Edges {
  before: boolean
  after: boolean
}

/**
 * A horizontal timeline with one stop per level. Unlocked levels (complete ones and
 * the one in progress) can be picked; locked ones can't. The level on screen is
 * highlighted and scrolled into view. When the stops don't fit, a fade and an arrow
 * mark each end that has more stops; an arrow scrolls by one stop.
 */
export function Timeline({ levels, progress, currentIndex, onSelect }: TimelineProps) {
  const listRef = useRef<HTMLOListElement>(null)
  const currentRef = useRef<HTMLLIElement>(null)
  const [edges, setEdges] = useState<Edges>({ before: false, after: false })

  const updateEdges = useCallback(() => {
    const list = listRef.current
    if (!list) return
    const max = list.scrollWidth - list.clientWidth
    const left = Math.min(Math.max(list.scrollLeft, 0), max)
    const before = left > EDGE_SLACK
    const after = left < max - EDGE_SLACK
    setEdges((e) => (e.before === before && e.after === after ? e : { before, after }))
  }, [])

  // Touch and trackpads scroll sideways on their own; a plain mouse wheel only
  // scrolls vertically, so turn it sideways while the timeline can still move.
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const onWheel = (event: WheelEvent) => {
      if (event.deltaX !== 0 || event.deltaY === 0) return
      const delta = event.deltaMode === 1 ? event.deltaY * LINE_HEIGHT : event.deltaY
      const max = list.scrollWidth - list.clientWidth
      if (delta < 0 ? list.scrollLeft <= 0 : list.scrollLeft >= max) return
      event.preventDefault()
      list.scrollLeft += delta
    }
    list.addEventListener('wheel', onWheel, { passive: false })
    list.addEventListener('scroll', updateEdges, { passive: true })
    window.addEventListener('resize', updateEdges)
    return () => {
      list.removeEventListener('wheel', onWheel)
      list.removeEventListener('scroll', updateEdges)
      window.removeEventListener('resize', updateEdges)
    }
  }, [updateEdges])

  // Centre the current stop in the timeline without scrolling the page.
  useEffect(() => {
    const list = listRef.current
    const stop = currentRef.current
    if (!list || !stop) return
    list.scrollLeft = stop.offsetLeft - (list.clientWidth - stop.offsetWidth) / 2
    updateEdges()
  }, [currentIndex, updateEdges])

  const scrollByStop = (direction: -1 | 1) => {
    const list = listRef.current
    const stop = list?.firstElementChild as HTMLElement | null
    if (!list || !stop) return
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    list.scrollBy({ left: direction * stop.offsetWidth, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <nav className="timeline" aria-label="Timeline">
      <ol ref={listRef} className="timeline__list">
        {levels.map((level, index) => {
          const unlocked = isLevelUnlocked(levels, index, progress)
          const state = !unlocked ? 'locked' : isLevelComplete(level, progress) ? 'done' : 'open'
          const current = index === currentIndex
          const label = `${level.title}, ${level.period}${state === 'open' ? '' : ` (${state})`}`
          return (
            <li
              key={level.id}
              ref={current ? currentRef : undefined}
              className="timeline__stop"
              data-state={state}
              data-current={current || undefined}
            >
              <button
                type="button"
                className="timeline__button"
                aria-label={label}
                aria-current={current ? 'step' : undefined}
                disabled={!unlocked}
                onClick={() => onSelect(index)}
              >
                <span className="timeline__marker" aria-hidden="true">
                  <span className="timeline__dot">
                    {state === 'done' && <CheckIcon />}
                    {state === 'locked' && <LockIcon />}
                  </span>
                </span>
                <span className="timeline__title">{level.title}</span>
                <span className="timeline__period">{level.period}</span>
              </button>
            </li>
          )
        })}
      </ol>
      {edges.before && (
        <div className="timeline__edge timeline__edge--before">
          <IconButton
            label="Earlier levels"
            variant="secondary"
            size="sm"
            className="timeline__arrow"
            tabIndex={-1}
            onClick={() => scrollByStop(-1)}
          >
            <ChevronIcon direction="before" />
          </IconButton>
        </div>
      )}
      {edges.after && (
        <div className="timeline__edge timeline__edge--after">
          <IconButton
            label="Later levels"
            variant="secondary"
            size="sm"
            className="timeline__arrow"
            tabIndex={-1}
            onClick={() => scrollByStop(1)}
          >
            <ChevronIcon direction="after" />
          </IconButton>
        </div>
      )}
    </nav>
  )
}

function CheckIcon() {
  return (
    <svg className="timeline__icon timeline__icon--check" viewBox="0 0 12 12" width="10" height="10">
      <path d="M2.5 6.25 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg className="timeline__icon timeline__icon--lock" viewBox="0 0 12 12" width="10" height="10">
      <rect x="2.5" y="5.25" width="7" height="5" rx="1" fill="currentColor" />
      <path d="M4 5.25V4a2 2 0 0 1 4 0v1.25" fill="none" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  )
}

function ChevronIcon({ direction }: { direction: 'before' | 'after' }) {
  return (
    <svg viewBox="0 0 16 16">
      <path
        d={direction === 'before' ? 'M10 3.5 5.5 8l4.5 4.5' : 'M6 3.5 10.5 8 6 12.5'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
