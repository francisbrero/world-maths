import { SHAPES, type Shape } from './group'

export const DEFAULT_N = 5

/** The catalogue params: shape. Optional n (3 to 12) for roots-of-unity: the roots of xⁿ = 1, 5 by default. */
export function validateSymmetryShuffle(params: Record<string, unknown>): string | null {
  const { shape, n } = params
  if (!SHAPES.includes(shape as Shape)) return `symmetry-shuffle: shape must be one of ${SHAPES.join(', ')}`
  if (n === undefined) return null
  if (shape !== 'roots-of-unity') return 'symmetry-shuffle: n is only for roots-of-unity'
  if (!Number.isInteger(n) || (n as number) < 3 || (n as number) > 12) return 'symmetry-shuffle: n must be a whole number from 3 to 12'
  return null
}

export function readParams(params: Record<string, unknown>): { shape: Shape; n: number } {
  if (validateSymmetryShuffle(params) !== null) return { shape: 'triangle', n: DEFAULT_N }
  return { shape: params.shape as Shape, n: (params.n as number | undefined) ?? DEFAULT_N }
}
