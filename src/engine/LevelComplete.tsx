import { useId } from 'react'
import { Button } from './ui'
import './LevelComplete.css'

export interface LevelCompleteProps {
  /** Title of the level just completed. */
  title: string
  /** How many places the level has; all of them are done. */
  places: number
  /** Title of the level after this one, or undefined when this was the last level. */
  nextTitle?: string
  onContinue: () => void
  /** Hides the panel, to look at the finished map. */
  onDismiss: () => void
}

/**
 * The celebration over the map when every place of a level is done: an ink
 * stamp, the level, the count of places and a button on to the next level,
 * or the end of the game after the last one. The player can close it to look
 * at the finished map.
 */
export function LevelComplete({ title, places, nextTitle, onContinue, onDismiss }: LevelCompleteProps) {
  const titleId = useId()
  return (
    <div className="level-complete">
      <section className="level-complete__panel" aria-labelledby={titleId}>
        <div className="level-complete__stamp" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M5 12.5 9.8 17 19 7.5" />
          </svg>
        </div>
        <p className="level-complete__eyebrow">{nextTitle ? 'Level complete' : 'Journey complete'}</p>
        <h2 id={titleId} className="level-complete__title">
          {nextTitle ? `You've completed the ${title} level` : 'You finished every level'}
        </h2>
        {!nextTitle && <p className="level-complete__copy">The {title} level was the last one.</p>}
        <p className="level-complete__count">
          <span className="level-complete__number">{places}</span> {places === 1 ? 'place' : 'places'} explored
        </p>
        <div className="level-complete__actions">
          {nextTitle && (
            <Button size="lg" className="level-complete__continue" onClick={onContinue}>
              Continue to {nextTitle}
            </Button>
          )}
          <Button
            variant={nextTitle ? 'ghost' : 'primary'}
            size={nextTitle ? 'md' : 'lg'}
            className={nextTitle ? undefined : 'level-complete__continue'}
            onClick={onDismiss}
          >
            {nextTitle ? 'Stay on this map' : 'Back to the map'}
          </Button>
        </div>
      </section>
    </div>
  )
}
