import type { ExplorableDefinition } from '../types'
import { NumberBases } from './NumberBases'
import { validate } from './validate'

export const numberBases: ExplorableDefinition = { component: NumberBases, validate }
