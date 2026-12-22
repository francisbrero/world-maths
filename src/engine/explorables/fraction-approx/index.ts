import type { ExplorableDefinition } from '../types'
import { FractionApprox } from './FractionApprox'
import { validate } from './validate'

export const fractionApprox: ExplorableDefinition = { component: FractionApprox, validate }
