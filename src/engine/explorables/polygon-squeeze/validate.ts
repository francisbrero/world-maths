import { SIDES_CEILING, SIDES_FLOOR } from './maths'

const isWhole = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)

export function validate(params: Record<string, unknown>): string | null {
  const { minSides, maxSides, marks, sides } = params
  if (!isWhole(minSides) || minSides < SIDES_FLOOR) return `minSides must be a whole number, at least ${SIDES_FLOOR}`
  if (!isWhole(maxSides) || maxSides <= minSides || maxSides > SIDES_CEILING)
    return `maxSides must be a whole number above minSides, at most ${SIDES_CEILING}`
  const inRange = (n: unknown) => isWhole(n) && n >= minSides && n <= maxSides
  if (marks !== undefined && (!Array.isArray(marks) || !marks.every(inRange)))
    return 'marks must be whole numbers of sides from minSides to maxSides'
  if (sides !== undefined && !inRange(sides)) return 'sides must be a whole number from minSides to maxSides'
  return null
}
