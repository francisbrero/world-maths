import { COEFFICIENTS, FAMILIES, LIMIT, type Family } from './math'

export interface CoordinatePlotParams {
  family: Family
  showArea: boolean
  /** Starting values of the coefficients, in the order of COEFFICIENTS[family]. */
  coefficients: number[]
  /** The x-interval whose area is shaded (not for circles, which shade the disc). */
  area: [number, number]
}

const DEFAULT_AREA: [number, number] = [0, 2]

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isHalf(n: number): boolean {
  return Number.isInteger(n * 2)
}

/**
 * Checks family and showArea, and the optional coefficients and area. The figure draws a wider window than the
 * sliders' −5 to 5 (x from −7.5 to 7.5, y from −5 to 5) so it fills its 3:2 frame: see frame.ts for where a point lands.
 */
export function validateCoordinatePlot(params: Record<string, unknown>): string | null {
  const { family, showArea, coefficients, area } = params
  if (!(FAMILIES as readonly unknown[]).includes(family)) {
    return `coordinate-plot: family must be one of ${FAMILIES.join(', ')}`
  }
  if (showArea !== undefined && typeof showArea !== 'boolean') return 'coordinate-plot: showArea must be true or false'
  const sliders = COEFFICIENTS[family as Family]
  if (coefficients !== undefined) {
    const names = sliders.map((s) => s.name).join(', ')
    if (!Array.isArray(coefficients) || coefficients.length !== sliders.length || !coefficients.every(isNumber)) {
      return `coordinate-plot: coefficients for a ${family} must be ${sliders.length} numbers (${names})`
    }
    for (const [i, s] of sliders.entries()) {
      const v = coefficients[i] as number
      if (v < s.min || v > s.max) return `coordinate-plot: ${s.name} must be from ${s.min} to ${s.max}`
      if (!Number.isInteger(Math.round((v - s.min) / s.step * 1e6) / 1e6)) {
        return `coordinate-plot: ${s.name} must be a multiple of ${s.step}, so its slider can show it`
      }
    }
  }
  if (area !== undefined) {
    if (!Array.isArray(area) || area.length !== 2 || !area.every(isNumber)) {
      return 'coordinate-plot: area must be [from, to], two numbers'
    }
    const [from, to] = area as [number, number]
    if (from < -LIMIT || to > LIMIT || from >= to || !isHalf(from) || !isHalf(to)) {
      return `coordinate-plot: area must go from a smaller to a larger multiple of 0.5, within −${LIMIT} to ${LIMIT}`
    }
  }
  return null
}

/** The params to draw with: the given ones when valid, a parabola otherwise. */
export function readCoordinatePlotParams(params: Record<string, unknown>): CoordinatePlotParams {
  const valid = validateCoordinatePlot(params) === null
  const family: Family = valid ? (params.family as Family) : 'parabola'
  const coefficients =
    valid && params.coefficients !== undefined
      ? (params.coefficients as number[])
      : COEFFICIENTS[family].map((s) => s.start)
  return {
    family,
    showArea: valid && params.showArea === true,
    coefficients,
    area: valid && params.area !== undefined ? (params.area as [number, number]) : DEFAULT_AREA,
  }
}
