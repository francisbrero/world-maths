import type { ExplorableDefinition } from '../types'
import { SignedNumbers } from './SignedNumbers'
import { validateSignedNumbers } from './validate'

export const signedNumbers: ExplorableDefinition = { component: SignedNumbers, validate: validateSignedNumbers }
