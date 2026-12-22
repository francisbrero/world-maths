import { Placeholder } from './Placeholder'
import type { ExplorableDefinition, ExplorableKind } from './types'

export * from './types'

// One line per implemented widget, in catalogue order. Each widget lives in ./<kind>/.
export const explorables: Partial<Record<ExplorableKind, ExplorableDefinition>> = {}

export function getExplorable(kind: ExplorableKind): ExplorableDefinition {
  return explorables[kind] ?? { component: Placeholder, validate: () => null }
}
