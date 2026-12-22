import {
  compare,
  DIAMETER_MAX,
  frac,
  greedySplit,
  isFraction,
  MAX_DENOMINATOR,
  MAX_FRACTIONS,
  MAX_PIECES,
  MAX_TYPED,
  sumOfUnits,
  TAKE_AWAY_MAX,
  TAKE_AWAY_MIN,
} from './maths'

const isWhole = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)

export function validate(params: Record<string, unknown>): string | null {
  const { mode, fractions, pieces, diameter, takeAway } = params
  if (mode !== undefined && mode !== 'split' && mode !== 'rhind-circle') return "mode must be 'split' or 'rhind-circle'"
  if (mode === 'rhind-circle') {
    if (fractions !== undefined || pieces !== undefined) return "fractions and pieces belong to mode 'split'"
    if (diameter !== undefined && !(isWhole(diameter) && diameter >= 1 && diameter <= DIAMETER_MAX))
      return `diameter must be a whole number from 1 to ${DIAMETER_MAX}`
    if (takeAway !== undefined && !(isWhole(takeAway) && takeAway >= TAKE_AWAY_MIN && takeAway <= TAKE_AWAY_MAX))
      return `takeAway must be a whole number from ${TAKE_AWAY_MIN} to ${TAKE_AWAY_MAX}`
    return null
  }
  if (diameter !== undefined || takeAway !== undefined) return "diameter and takeAway belong to mode 'rhind-circle'"
  if (fractions !== undefined) {
    if (!Array.isArray(fractions) || fractions.length < 1 || fractions.length > MAX_FRACTIONS)
      return `fractions must be a list of 1 to ${MAX_FRACTIONS} [numerator, denominator] pairs`
    for (const f of fractions) {
      if (!isFraction(f))
        return `fractions must be [numerator, denominator] pairs of whole numbers, numerator from 2 to below the denominator, denominator at most ${MAX_DENOMINATOR}`
      if (greedySplit(frac(f[0], f[1]), MAX_PIECES + 1).length > MAX_PIECES)
        return `${f[0]}/${f[1]} needs more than ${MAX_PIECES} greedy pieces`
    }
    if (new Set(fractions.map((f: [number, number]) => `${f[0]}/${f[1]}`)).size !== fractions.length) return 'fractions must not repeat'
  }
  if (pieces !== undefined) {
    if (!Array.isArray(pieces) || pieces.length < 1 || pieces.length > MAX_PIECES)
      return `pieces must be a list of 1 to ${MAX_PIECES} denominators`
    if (!pieces.every((k) => isWhole(k) && k >= 2 && k <= MAX_TYPED)) return `pieces must be whole numbers from 2 to ${MAX_TYPED}`
    if (new Set(pieces).size !== pieces.length) return 'pieces must all differ'
    const first: [number, number] = Array.isArray(fractions) ? fractions[0] : [2, 7]
    if (compare(sumOfUnits(pieces.map(BigInt)), frac(first[0], first[1])) > 0)
      return `pieces add up to more than ${first[0]}/${first[1]}`
  }
  return null
}
