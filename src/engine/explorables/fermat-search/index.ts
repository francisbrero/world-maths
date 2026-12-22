import type { ExplorableDefinition } from '../types'
import { FermatSearch } from './FermatSearch'
import { validate } from './validate'

export const fermatSearch: ExplorableDefinition = { component: FermatSearch, validate }
