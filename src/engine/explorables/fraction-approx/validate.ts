import { closest, isTarget, MAX_DENOMINATOR, targetValue } from './maths'

const isWhole = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)

export function validate(params: Record<string, unknown>): string | null {
  const { target, maxDenominator, highlight, denominator } = params
  if (!isTarget(target)) return "target must be 'pi', 'sqrt2' or a number above 0, at most 1000"
  if (!isWhole(maxDenominator) || maxDenominator < 2 || maxDenominator > MAX_DENOMINATOR)
    return `maxDenominator must be a whole number from 2 to ${MAX_DENOMINATOR}`
  if (denominator !== undefined && (!isWhole(denominator) || denominator < 1 || denominator > maxDenominator))
    return 'denominator must be a whole number from 1 to maxDenominator'
  if (highlight === undefined) return null
  if (!Array.isArray(highlight)) return 'highlight must be a list of [numerator, denominator] pairs'
  for (const h of highlight) {
    if (!Array.isArray(h) || h.length !== 2 || !isWhole(h[0]) || !isWhole(h[1]) || h[1] < 1 || h[1] > maxDenominator)
      return 'highlight must be [numerator, denominator] pairs of whole numbers, denominators from 1 to maxDenominator'
    // The widget shows the closest fraction for each denominator, so a highlight must be that one.
    const best = closest(targetValue(target), h[1])
    if (best.num !== h[0]) return `highlight ${h[0]}/${h[1]} is not the closest fraction with denominator ${h[1]}: ${best.num}/${h[1]} is`
  }
  return null
}
