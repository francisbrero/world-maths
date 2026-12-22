import type { ExplorableDefinition } from '../types'
import { TuringMachine } from './TuringMachine'
import { validate } from './validate'

export const turingMachine: ExplorableDefinition = { component: TuringMachine, validate }
