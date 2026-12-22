import { DEFAULT_MAX, isSystem, MAX_VALUE } from './maths'

const isWhole = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)

export function validate(params: Record<string, unknown>): string | null {
  const { systems, start, max } = params
  if (!Array.isArray(systems) || systems.length === 0 || !systems.every(isSystem))
    return "systems must list one or more of 'babylonian', 'egyptian', 'roman', 'hindu-arabic', 'binary'"
  if (new Set(systems).size !== systems.length) return 'systems must not repeat'
  if (max !== undefined && (!isWhole(max) || max < 2 || max > MAX_VALUE)) return `max must be a whole number from 2 to ${MAX_VALUE}`
  const top = isWhole(max) ? max : Math.max(DEFAULT_MAX, isWhole(start) ? start : 0)
  if (!isWhole(start) || start < 1 || start > Math.min(top, MAX_VALUE)) return `start must be a whole number from 1 to ${Math.min(top, MAX_VALUE)}`
  return null
}
