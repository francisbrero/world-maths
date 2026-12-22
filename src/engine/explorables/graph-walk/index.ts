import type { ExplorableDefinition } from '../types'
import { GraphWalk } from './GraphWalk'
import { validateGraphWalk } from './validate'

export const graphWalk: ExplorableDefinition = { component: GraphWalk, validate: validateGraphWalk }
