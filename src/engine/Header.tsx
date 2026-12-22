import { useEffect, useId, useRef, useState } from 'react'
import { placesText } from './places'
import { Button, IconButton } from './ui'
import './Header.css'

export interface HeaderProps {
  /** Places done in the level on screen. */
  done: number
  /** Places in the level on screen. */
  total: number
  /** Wipes all saved progress. Called only once the player confirms. */
  onReset: () => void
}

/**
 * The top bar: the game title, progress in the level on screen, and a menu holding
 * Reset progress, which asks for confirmation before it wipes anything.
 */
export function Header({ done, total, onReset }: HeaderProps) {
  const [menu, setMenu] = useState<'closed' | 'open' | 'confirm'>('closed')
  const id = useId()
  const wrapRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)

  // Close on Escape (back to the menu button), or on a press or focus outside the menu.
  useEffect(() => {
    if (menu === 'closed') return
    const onPointerDown = (event: Event) => {
      if (!wrapRef.current?.contains(event.target as Node)) setMenu('closed')
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMenu('closed')
      menuButtonRef.current?.focus()
    }
    // Tabbing out of the menu closes it too.
    const onFocusIn = (event: FocusEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setMenu('closed')
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('focusin', onFocusIn)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('focusin', onFocusIn)
    }
  }, [menu])

  // The safe choice has focus when the confirmation appears.
  useEffect(() => {
    if (menu === 'confirm') cancelRef.current?.focus()
  }, [menu])

  const close = () => {
    setMenu('closed')
    menuButtonRef.current?.focus()
  }

  return (
    <header className="header">
      <h1 className="header__title">World Maths</h1>
      <div className="header__end">
        <p className="header__progress">{placesText(done, total)}</p>
        <div ref={wrapRef} className="header__menu-wrap">
          <IconButton
            ref={menuButtonRef}
            label="Menu"
            className="header__menu-button"
            aria-expanded={menu !== 'closed'}
            aria-controls={menu === 'closed' ? undefined : `${id}-menu`}
            onClick={() => setMenu((m) => (m === 'closed' ? 'open' : 'closed'))}
          >
            <svg viewBox="0 0 20 20" fill="currentColor">
              <circle cx="4" cy="10" r="1.75" />
              <circle cx="10" cy="10" r="1.75" />
              <circle cx="16" cy="10" r="1.75" />
            </svg>
          </IconButton>
          {menu !== 'closed' && (
            <div id={`${id}-menu`} className="header__menu">
              {menu === 'open' ? (
                <Button variant="ghost" className="header__menu-item" onClick={() => setMenu('confirm')}>
                  Reset progress
                </Button>
              ) : (
                <div
                  className="header__confirm"
                  role="alertdialog"
                  aria-labelledby={`${id}-confirm-title`}
                  aria-describedby={`${id}-confirm-text`}
                >
                  <p id={`${id}-confirm-title`} className="header__confirm-title">
                    Reset all progress?
                  </p>
                  <p id={`${id}-confirm-text`} className="header__confirm-text">
                    Every place you completed, in every level, will be cleared.
                  </p>
                  <div className="header__confirm-actions">
                    <Button ref={cancelRef} variant="secondary" size="sm" onClick={close}>
                      Cancel
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        close()
                        onReset()
                      }}
                    >
                      Reset
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export interface LevelHeadingProps {
  title: string
  period: string
  /** Places done in this level. */
  done: number
  /** Places in this level. */
  total: number
}

/** The level on screen: its title, its period and a short progress bar. */
export function LevelHeading({ title, period, done, total }: LevelHeadingProps) {
  const share = total > 0 ? Math.min(done / total, 1) : 0
  return (
    <div className="level-heading">
      <h2 className="level-heading__title">{title}</h2>
      <p className="level-heading__period">{period}</p>
      <div
        className="level-heading__bar"
        role="progressbar"
        aria-label="Level progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={placesText(done, total)}
      >
        <span className="level-heading__fill" style={{ width: `${share * 100}%` }} />
      </div>
    </div>
  )
}
