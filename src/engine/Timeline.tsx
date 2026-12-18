import { useEffect, useRef } from 'react'
import { isLevelComplete, isLevelUnlocked, type Progress } from './progress'
import type { Level } from './types'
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

/**
 * A horizontal timeline with one stop per level. Unlocked levels (complete ones and
 * the one in progress) can be picked; locked ones can't. The level on screen is
 * highlighted and scrolled into view.
 */
export function Timeline({ levels, progress, currentIndex, onSelect }: TimelineProps) {
  const listRef = useRef<HTMLOListElement>(null)
  const currentRef = useRef<HTMLLIElement>(null)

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
    return () => list.removeEventListener('wheel', onWheel)
  }, [])

  // Centre the current stop in the timeline without scrolling the page.
  useEffect(() => {
    const list = listRef.current
    const stop = currentRef.current
    if (!list || !stop) return
    list.scrollLeft = stop.offsetLeft - (list.clientWidth - stop.offsetWidth) / 2
  }, [currentIndex])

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
                <span className="timeline__dot" aria-hidden="true">
                  {state === 'done' ? '✓' : ''}
                </span>
                <span className="timeline__title">{level.title}</span>
                <span className="timeline__period">{level.period}</span>
                {state === 'locked' && <span className="timeline__locked">Locked</span>}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
