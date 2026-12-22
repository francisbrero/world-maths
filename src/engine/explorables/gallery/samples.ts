import type { ExplorableKind } from '../types'

/** Example params per widget, for the gallery. One entry per widget, in catalogue order. */
export const samples: Partial<Record<ExplorableKind, Record<string, unknown>[]>> = {
  'polygon-squeeze': [
    { minSides: 6, maxSides: 96, marks: [6, 12, 24, 48, 96] },
    { minSides: 6, maxSides: 24576, marks: [6, 96, 192, 3072, 24576] },
  ],
  'fraction-approx': [{ target: 'pi', maxDenominator: 120, highlight: [[22, 7], [355, 113]] }],
  'unit-circle': [{ showTable: true, stepDegrees: 3.75, radius: 3438 }],
  'number-bases': [{ systems: ['babylonian', 'egyptian', 'roman', 'hindu-arabic', 'binary'], start: 3661 }],
  'unit-fractions': [
    { fractions: [[2, 7], [2, 13], [6, 10]] },
    { mode: 'rhind-circle' },
    { fractions: [[6, 10]], pieces: [2, 10] },
  ],
}
