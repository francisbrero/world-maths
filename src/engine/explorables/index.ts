import { angleSum } from './angle-sum'
import { constructiblePolygons } from './constructible-polygons'
import { Placeholder } from './Placeholder'
import { symmetryShuffle } from './symmetry-shuffle'
import type { ExplorableDefinition, ExplorableKind } from './types'

export * from './types'

// One line per implemented widget, in catalogue order. Each widget lives in ./<kind>/.
export const explorables: Partial<Record<ExplorableKind, ExplorableDefinition>> = {
  'angle-sum': angleSum,
  'constructible-polygons': constructiblePolygons,
  'symmetry-shuffle': symmetryShuffle,
}

export function getExplorable(kind: ExplorableKind): ExplorableDefinition {
  return explorables[kind] ?? { component: Placeholder, validate: () => null }
}
