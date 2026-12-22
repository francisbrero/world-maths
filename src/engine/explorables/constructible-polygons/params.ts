export const MAX_N = 1000
export const MAX_HIGHLIGHT = 4

/** The catalogue params: maxN (4 to 1000, so there is something to slide) and highlight (up to 4 different n between 3 and maxN). */
export function validateConstructiblePolygons(params: Record<string, unknown>): string | null {
  const { maxN, highlight } = params
  if (!Number.isInteger(maxN) || (maxN as number) < 4 || (maxN as number) > MAX_N) {
    return `constructible-polygons: maxN must be a whole number from 4 to ${MAX_N}`
  }
  if (highlight === undefined) return null
  if (!Array.isArray(highlight) || highlight.length === 0 || highlight.length > MAX_HIGHLIGHT) {
    return `constructible-polygons: highlight must list 1 to ${MAX_HIGHLIGHT} numbers`
  }
  for (const n of highlight) {
    if (!Number.isInteger(n) || n < 3 || n > (maxN as number)) {
      return `constructible-polygons: highlight ${String(n)} must be a whole number from 3 to maxN`
    }
  }
  if (new Set(highlight).size !== highlight.length) return 'constructible-polygons: a highlight is listed twice'
  return null
}

/** maxN and highlight, with safe defaults when the params are unusable. */
export function readParams(params: Record<string, unknown>): { maxN: number; highlight: number[] } {
  if (validateConstructiblePolygons(params) !== null) return { maxN: 20, highlight: [] }
  return { maxN: params.maxN as number, highlight: (params.highlight as number[] | undefined) ?? [] }
}

/** What the still drawing shows: the highlights, or 5, 7 and 17 (two that can be built and one that can't), topped up from 3. */
export function figureSides(maxN: number, highlight: number[]): number[] {
  if (highlight.length) return highlight
  const picks = [5, 7, 17].filter((n) => n <= maxN)
  for (let n = 3; picks.length < 3 && n <= maxN; n += 1) if (!picks.includes(n)) picks.push(n)
  return picks.sort((a, b) => a - b)
}
