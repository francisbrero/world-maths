import type { ExplorableDefinition } from '../types'
import { PolygonSqueeze } from './PolygonSqueeze'
import { validate } from './validate'

export const polygonSqueeze: ExplorableDefinition = { component: PolygonSqueeze, validate }
