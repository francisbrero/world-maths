import { getExplorable, type ExplorableKind } from '../explorables'

export interface FigureProps {
  widget: ExplorableKind
  params: Record<string, unknown>
}

/** An explorable widget in its figure mode: a still drawing with no controls. */
export function Figure({ widget, params }: FigureProps) {
  const { component: Widget } = getExplorable(widget)
  return (
    <div className="visual__figure" data-widget={widget}>
      <Widget mode="figure" params={params} />
    </div>
  )
}
