// xⁿ + yⁿ against zⁿ: Pythagorean triples for n = 2, near misses for n > 2
// (there are no solutions in whole numbers for n > 2: Fermat's Last Theorem).

export const MIN_N = 2
export const MAX_N = 5
export const MIN_VALUE = 5
export const MAX_VALUE = 100

export interface Try {
  x: number
  y: number
  z: number
  n: number
}

/** xⁿ + yⁿ − zⁿ, exact: every value stays far below 2⁵³ for x, y, z ≤ 100 and n ≤ 5. */
export function gap({ x, y, z, n }: Try): number {
  return x ** n + y ** n - z ** n
}

/** Every Pythagorean triple x < y < z with z up to maxValue, by z then x. */
export function pythagoreanTriples(maxValue: number): Try[] {
  const triples: Try[] = []
  for (let z = 1; z <= maxValue; z++) {
    for (let x = 1; x < z; x++) {
      for (let y = x + 1; y < z; y++) if (x * x + y * y === z * z) triples.push({ x, y, z, n: 2 })
    }
  }
  return triples
}

/** The whole z, at least minZ, with zⁿ closest to xⁿ + yⁿ. */
export function nearestZ(x: number, y: number, n: number, minZ = 1): number {
  const target = x ** n + y ** n
  const root = Math.round(target ** (1 / n))
  let best = Math.max(minZ, root - 1)
  for (let z = best; z <= Math.max(best, root + 1); z++) if (Math.abs(target - z ** n) < Math.abs(target - best ** n)) best = z
  return best
}

/**
 * For n > 2: for each x ≤ y, the z closest to a solution, keeping those with
 * z up to maxValue, closest first (by |gap|, then by size).
 */
export function nearMisses(n: number, maxValue: number): Try[] {
  const misses: Try[] = []
  for (let x = 2; x <= maxValue; x++) {
    for (let y = x; y <= maxValue; y++) {
      const z = nearestZ(x, y, n, y + 1)
      if (z <= maxValue) misses.push({ x, y, z, n })
    }
  }
  return misses.sort((u, v) => Math.abs(gap(u)) - Math.abs(gap(v)) || u.z - v.z)
}

/** All (x, y, z) up to maxValue with xⁿ + yⁿ = zⁿ. */
export function solutions(n: number, maxValue: number): Try[] {
  const found: Try[] = []
  for (let x = 1; x <= maxValue; x++) {
    for (let y = x; y <= maxValue; y++) {
      const z = nearestZ(x, y, n)
      if (z <= maxValue && gap({ x, y, z, n }) === 0) found.push({ x, y, z, n })
    }
  }
  return found
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
export const sup = (n: number) => [...String(n)].map((d) => SUP[Number(d)]).join('')
export const grouped = (n: number) => n.toLocaleString('en-US').replaceAll(',', ' ')
