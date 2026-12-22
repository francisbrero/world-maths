import { SURFACES, type Surface } from './geometry'

/** The catalogue params: surfaces, a non-empty list of flat, hyperbolic and sphere, each at most once. */
export function validateAngleSum(params: Record<string, unknown>): string | null {
  const { surfaces } = params
  if (!Array.isArray(surfaces) || surfaces.length === 0) return 'angle-sum: surfaces must be a non-empty list'
  for (const s of surfaces) {
    if (!SURFACES.includes(s as Surface)) return `angle-sum: unknown surface "${String(s)}" (use ${SURFACES.join(', ')})`
  }
  if (new Set(surfaces).size !== surfaces.length) return 'angle-sum: a surface is listed twice'
  return null
}

/** The surfaces to show, in the order given; flat and hyperbolic when the params are unusable. */
export function readSurfaces(params: Record<string, unknown>): Surface[] {
  if (validateAngleSum(params) !== null) return ['flat', 'hyperbolic']
  return params.surfaces as Surface[]
}
