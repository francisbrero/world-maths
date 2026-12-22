import { MAX_N, MAX_VALUE, MIN_N, MIN_VALUE } from './powers'

const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)

/**
 * Params: `maxValue`, the largest x, y or z (5 to 100). Optional `start`:
 * [x, y, z, n], the try shown first (and drawn in figure mode).
 */
export function validate(params: Record<string, unknown>): string | null {
  const { maxValue, start } = params
  if (!isInt(maxValue) || maxValue < MIN_VALUE || maxValue > MAX_VALUE) return `maxValue must be a whole number from ${MIN_VALUE} to ${MAX_VALUE}`
  if (start !== undefined) {
    if (!Array.isArray(start) || start.length !== 4 || !start.every(isInt)) return 'start must be [x, y, z, n], whole numbers'
    const [x, y, z, n] = start as number[]
    if ([x, y, z].some((v) => v < 1 || v > maxValue)) return `start x, y and z must be from 1 to maxValue (${maxValue})`
    if (n < MIN_N || n > MAX_N) return `start n must be from ${MIN_N} to ${MAX_N}`
  }
  return null
}
