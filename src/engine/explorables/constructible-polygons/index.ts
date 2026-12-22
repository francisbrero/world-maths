import type { ExplorableDefinition } from '../types'
import { ConstructiblePolygons } from './ConstructiblePolygons'
import { validateConstructiblePolygons } from './params'

export const constructiblePolygons: ExplorableDefinition = {
  component: ConstructiblePolygons,
  validate: validateConstructiblePolygons,
}
