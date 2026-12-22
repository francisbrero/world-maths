import type { ExplorableDefinition } from '../types'
import { SequenceGrower } from './SequenceGrower'
import { validateSequenceGrower } from './validate'

export const sequenceGrower: ExplorableDefinition = { component: SequenceGrower, validate: validateSequenceGrower }
