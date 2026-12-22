import { rulerValues } from './math'

export interface LogScaleParams {
  /** The largest number on the sliding ruler; the fixed ruler goes to max², so every product fits. */
  max: number
  /** Where the sliding ruler's 1 starts. */
  a: number
  /** Where the cursor starts on the sliding ruler. */
  b: number
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

/** Checks range: [1, max] (the 1 is where every length starts, as log 1 = 0), and the optional a and b. */
export function validateLogScale(params: Record<string, unknown>): string | null {
  const { range, a, b } = params
  if (!Array.isArray(range) || range.length !== 2 || !range.every(isNumber)) {
    return 'log-scale: range must be [min, max], two numbers'
  }
  const [min, max] = range as [number, number]
  if (min !== 1) return 'log-scale: range must start at 1, where every length on a log ruler starts'
  if (max <= 1 || max > 1000) return 'log-scale: the range max must be above 1 and at most 1000'
  for (const [name, v] of [
    ['a', a],
    ['b', b],
  ] as const) {
    if (v !== undefined && (!isNumber(v) || v < 1 || v > max)) return `log-scale: ${name} must be a number from 1 to ${max}`
    if (v !== undefined && !rulerValues(max).includes(v)) {
      return `log-scale: ${name} must have at most two significant figures (like 2.5 or 36), so the ruler can show it`
    }
  }
  return null
}

/** The params to draw with: the given ones when valid, a neutral 1 to 10 ruler otherwise. */
export function readLogScaleParams(params: Record<string, unknown>): LogScaleParams {
  if (validateLogScale(params) !== null) return { max: 10, a: 2, b: 3 }
  const max = (params.range as [number, number])[1]
  const a = (params.a as number | undefined) ?? Math.min(2, max)
  const b = (params.b as number | undefined) ?? Math.min(3, max)
  return { max, a, b }
}
