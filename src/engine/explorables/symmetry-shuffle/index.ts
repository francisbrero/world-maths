import type { ExplorableDefinition } from '../types'
import { validateSymmetryShuffle } from './params'
import { SymmetryShuffle } from './SymmetryShuffle'

export const symmetryShuffle: ExplorableDefinition = { component: SymmetryShuffle, validate: validateSymmetryShuffle }
