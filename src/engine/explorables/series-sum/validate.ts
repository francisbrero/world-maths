import { SERIES_KINDS } from './series'

export const MAX_TERMS = 2000

/** Checks series-sum params: series is one of the catalogue's four, maxTerms a whole number from 2 to 2000. */
export function validateSeriesSum(params: Record<string, unknown>): string | null {
  const { series, maxTerms } = params
  if (typeof series !== 'string' || !(SERIES_KINDS as readonly string[]).includes(series)) {
    return `series-sum: series must be one of ${SERIES_KINDS.join(', ')}`
  }
  if (typeof maxTerms !== 'number' || !Number.isInteger(maxTerms) || maxTerms < 2 || maxTerms > MAX_TERMS) {
    return `series-sum: maxTerms must be a whole number from 2 to ${MAX_TERMS}`
  }
  return null
}
