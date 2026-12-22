import type { ExplorableDefinition } from '../types'
import { DiagonalArgument } from './DiagonalArgument'
import { validate } from './validate'

export const diagonalArgument: ExplorableDefinition = { component: DiagonalArgument, validate }
