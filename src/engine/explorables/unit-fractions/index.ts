import type { ExplorableDefinition } from '../types'
import { UnitFractions } from './UnitFractions'
import { validate } from './validate'

export const unitFractions: ExplorableDefinition = { component: UnitFractions, validate }
