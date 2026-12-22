import '@fontsource-variable/fraunces/soft-italic.css'
import type { Visual as VisualData } from '../types'
import { Artifact } from './Artifact'
import { Figure } from './Figure'
import { Formula } from './Formula'
import { MapInset, type VisualPlace } from './MapInset'
import { Portrait } from './Portrait'
import { Quote } from './Quote'
import './Visual.css'

export type { VisualPlace }

export interface VisualProps {
  visual: VisualData
  /** What the visual shows, for screen readers: the beat's `alt`. */
  alt: string
  /** The geography the card is for: where a map inset centres. */
  place?: VisualPlace
}

function Drawing({ visual, place }: { visual: VisualData; place?: VisualPlace }) {
  switch (visual.kind) {
    case 'artifact':
      return <Artifact style={visual.style} title={visual.title} lines={visual.lines} />
    case 'figure':
      return <Figure widget={visual.widget} params={visual.params} />
    case 'portrait':
      return <Portrait name={visual.name} years={visual.years} />
    case 'formula':
      return <Formula text={visual.text} caption={visual.caption} />
    case 'quote':
      return <Quote text={visual.text} by={visual.by} />
    case 'map-inset':
      return place ? <MapInset {...place} /> : null
    default:
      // Data that skipped validation: an empty frame, never a crash.
      return null
  }
}

/**
 * A story beat's picture, drawn in code in the editorial atlas style. Every
 * kind fills the same 3:2 frame at the card's width, so beats don't jump, and
 * the frame is one image to screen readers, named by `alt`.
 */
export function Visual({ visual, alt, place }: VisualProps) {
  return (
    <div className="visual" role="img" aria-label={alt} data-kind={visual.kind} data-style={visual.kind === 'artifact' ? visual.style : undefined}>
      <Drawing visual={visual} place={place} />
    </div>
  )
}
