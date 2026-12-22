import type { ExplorableDefinition } from '../types'
import { EllipticCurve } from './EllipticCurve'
import { validate } from './validate'

export const ellipticCurve: ExplorableDefinition = { component: EllipticCurve, validate }
