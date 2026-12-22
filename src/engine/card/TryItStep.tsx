import { useEffect, useRef, useState } from 'react'
import { getExplorable } from '../explorables'
import type { Explorable } from '../types'
import { Button } from '../ui'
import './TryItStep.css'

interface TryItStepProps {
  explorable: Explorable
  /** Whether the takeaway shows: after the player's first interaction, or "Show me". */
  revealed: boolean
  onReveal: () => void
}

/** The Try it step: the place's explorable in interactive mode, its title and prompt, then its takeaway. */
export function TryItStep({ explorable, revealed, onReveal }: TryItStepProps) {
  const { component: Widget } = getExplorable(explorable.kind)
  const [askedToShow, setAskedToShow] = useState(false)
  const takeawayRef = useRef<HTMLParagraphElement>(null)

  // "Show me" is gone once pressed: put focus on what it revealed.
  useEffect(() => {
    if (askedToShow && revealed) takeawayRef.current?.focus()
  }, [askedToShow, revealed])

  return (
    <div className="try-it">
      <p className="location-card__kicker">Try it</p>
      <h3 className="try-it__title">{explorable.title}</h3>
      <p className="try-it__prompt">{explorable.prompt}</p>
      <div className="try-it__widget" data-kind={explorable.kind}>
        <Widget mode="interactive" params={explorable.params} onInteract={onReveal} />
      </div>
      <div className="try-it__takeaway" aria-live="polite">
        {revealed ? (
          <p ref={takeawayRef} tabIndex={-1} className="try-it__takeaway-text">
            {explorable.takeaway}
          </p>
        ) : (
          <Button
            variant="secondary"
            onClick={() => {
              setAskedToShow(true)
              onReveal()
            }}
          >
            Show me
          </Button>
        )}
      </div>
    </div>
  )
}
