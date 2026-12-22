import type { ExplorableProps } from './types'

/** Drawn for a widget kind that has no implementation yet: never crash a card. */
export function Placeholder({ mode }: ExplorableProps) {
  return (
    <div className="explorable-placeholder" role="img" aria-label="Interactive coming soon" data-mode={mode}>
      <span aria-hidden="true">∿</span>
    </div>
  )
}
