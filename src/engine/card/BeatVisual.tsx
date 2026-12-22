import { getExplorable, isExplorableKind } from '../explorables'
import type { Visual } from '../types'
import './BeatVisual.css'

export interface BeatVisualProps {
  visual: Visual
  /** The beat's alt text: the visual's accessible name. */
  alt: string
  /** Where the card's place is, for a map inset: the level's base map and the place's lat/long. */
  place?: { mapId?: string; lat: number; lon: number }
}

const str = (value: unknown) => (typeof value === 'string' ? value : '')

/**
 * A stand-in for a beat's visual, until #62's src/engine/visuals/Visual.tsx draws each kind for real:
 * a framed panel with the visual's words (or the widget's figure) so the carousel can be built and seen.
 */
export function BeatVisual({ visual, alt }: BeatVisualProps) {
  let content
  if (visual.kind === 'figure' && isExplorableKind(visual.widget)) {
    const { component: Widget } = getExplorable(visual.widget)
    const params = typeof visual.params === 'object' && visual.params !== null ? (visual.params as Record<string, unknown>) : {}
    content = <Widget mode="figure" params={params} />
  } else {
    const lines = Array.isArray(visual.lines) ? visual.lines.map(str) : []
    const main = str(visual.text) || str(visual.title) || str(visual.name) || lines[0] || '∿'
    const sub = str(visual.caption) || str(visual.by) || str(visual.years) || (str(visual.title) ? lines[0] : lines[1]) || ''
    content = (
      <>
        <span className="beat-visual__main">{main}</span>
        {sub && <span className="beat-visual__sub">{sub}</span>}
      </>
    )
  }
  return (
    <div className="beat-visual" role="img" aria-label={alt} data-kind={visual.kind}>
      <div className="beat-visual__inner" aria-hidden="true">
        {content}
      </div>
    </div>
  )
}
