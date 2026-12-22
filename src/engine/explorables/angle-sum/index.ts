import type { ExplorableDefinition } from '../types'
import { AngleSum } from './AngleSum'
import { validateAngleSum } from './params'

export const angleSum: ExplorableDefinition = { component: AngleSum, validate: validateAngleSum }
