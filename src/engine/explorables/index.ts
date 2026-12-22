import { angleSum } from './angle-sum'
import { CompleteSquare } from './complete-square/CompleteSquare'
import { validateCompleteSquare } from './complete-square/validate'
import { constructiblePolygons } from './constructible-polygons'
import { CoordinatePlot } from './coordinate-plot/CoordinatePlot'
import { validateCoordinatePlot } from './coordinate-plot/validate'
import { LogScale } from './log-scale/LogScale'
import { validateLogScale } from './log-scale/validate'
import { Placeholder } from './Placeholder'
import { ProbabilitySim } from './probability-sim/ProbabilitySim'
import { validateProbabilitySim } from './probability-sim/validate'
import { symmetryShuffle } from './symmetry-shuffle'
import type { ExplorableDefinition, ExplorableKind } from './types'

export * from './types'

// One line per implemented widget, in catalogue order. Each widget lives in ./<kind>/.
export const explorables: Partial<Record<ExplorableKind, ExplorableDefinition>> = {
  'complete-square': { component: CompleteSquare, validate: validateCompleteSquare },
  'log-scale': { component: LogScale, validate: validateLogScale },
  'coordinate-plot': { component: CoordinatePlot, validate: validateCoordinatePlot },
  'probability-sim': { component: ProbabilitySim, validate: validateProbabilitySim },
  'angle-sum': angleSum,
  'constructible-polygons': constructiblePolygons,
  'symmetry-shuffle': symmetryShuffle,
}

export function getExplorable(kind: ExplorableKind): ExplorableDefinition {
  return explorables[kind] ?? { component: Placeholder, validate: () => null }
}
