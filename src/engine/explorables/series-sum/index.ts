import type { ExplorableDefinition } from '../types'
import { SeriesSum } from './SeriesSum'
import { validateSeriesSum } from './validate'

export const seriesSum: ExplorableDefinition = { component: SeriesSum, validate: validateSeriesSum }
