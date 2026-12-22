// The five sequences of the sequence-grower widget, computed term by term.

export const SEQUENCE_KINDS = ['fibonacci', 'pascal', 'partitions', 'bernoulli', 'primes'] as const
export type SequenceKind = (typeof SEQUENCE_KINDS)[number]

/** The most terms each sequence can show before its picture stops being readable. */
export const MAX_TERMS: Record<SequenceKind, number> = {
  fibonacci: 20,
  pascal: 12,
  partitions: 8,
  bernoulli: 12,
  primes: 25,
}

/** 1, 1, 2, 3, 5, 8, …: each term is the sum of the two before it. */
export function fibonacci(count: number): number[] {
  const terms: number[] = []
  for (let i = 0; i < count; i++) terms.push(i < 2 ? 1 : terms[i - 1] + terms[i - 2])
  return terms
}

export interface Square {
  x: number
  y: number
  size: number
  /** The quarter circle of the spiral through this square, from one corner to the opposite one. */
  arc: { from: [number, number]; to: [number, number] }
}

/**
 * The squares of sides F1 … Fn laid in a spiral, each against the long side of
 * the rectangle the earlier ones make: right, down, left, up, right, …
 */
export function fibonacciSquares(count: number): Square[] {
  const sides = fibonacci(count)
  const squares: Square[] = []
  let box = { minX: 0, minY: 0, maxX: 0, maxY: 0 }
  sides.forEach((size, i) => {
    // Square 1 counts as "up", so square 2 goes right.
    const direction = (i + 3) % 4
    let x = 0
    let y = 0
    if (i > 0) {
      if (direction === 0) [x, y] = [box.maxX, box.minY]
      else if (direction === 1) [x, y] = [box.minX, box.maxY]
      else if (direction === 2) [x, y] = [box.minX - size, box.minY]
      else [x, y] = [box.minX, box.minY - size]
    }
    // Each arc ends where the next one starts, so the quarter circles join into one spiral.
    const corners: Record<number, Square['arc']> = {
      0: { from: [x, y], to: [x + size, y + size] },
      1: { from: [x + size, y], to: [x, y + size] },
      2: { from: [x + size, y + size], to: [x, y] },
      3: { from: [x, y + size], to: [x + size, y] },
    }
    squares.push({ x, y, size, arc: corners[direction] })
    box =
      i === 0
        ? { minX: 0, minY: 0, maxX: size, maxY: size }
        : {
            minX: Math.min(box.minX, x),
            minY: Math.min(box.minY, y),
            maxX: Math.max(box.maxX, x + size),
            maxY: Math.max(box.maxY, y + size),
          }
  })
  return squares
}

/** Rows 0 … count − 1 of the triangle: each number is the sum of the two above it. */
export function pascalRows(count: number): number[][] {
  const rows: number[][] = []
  for (let r = 0; r < count; r++) {
    const above = rows[r - 1]
    rows.push(Array.from({ length: r + 1 }, (_, k) => (k === 0 || k === r ? 1 : above[k - 1] + above[k])))
  }
  return rows
}

/** Every way to write n as a sum of whole numbers, order ignored, largest parts first: 4, 3+1, 2+2, 2+1+1, 1+1+1+1. */
export function partitionsOf(n: number, largest = n): number[][] {
  if (n === 0) return [[]]
  const ways: number[][] = []
  for (let part = Math.min(n, largest); part >= 1; part--) {
    for (const rest of partitionsOf(n - part, part)) ways.push([part, ...rest])
  }
  return ways
}

/** p(n), the number of partitions of n, by the standard counting table (not by listing them). */
export function partitionCount(n: number): number {
  const ways = Array.from({ length: n + 1 }, (_, i) => (i === 0 ? 1 : 0))
  for (let part = 1; part <= n; part++) {
    for (let total = part; total <= n; total++) ways[total] += ways[total - part]
  }
  return ways[n]
}

export interface Fraction {
  num: bigint
  den: bigint
}

const gcd = (a: bigint, b: bigint): bigint => {
  let [x, y] = [a < 0n ? -a : a, b < 0n ? -b : b]
  while (y !== 0n) [x, y] = [y, x % y]
  return x
}

const reduce = (num: bigint, den: bigint): Fraction => {
  if (num === 0n) return { num: 0n, den: 1n }
  const sign = den < 0n ? -1n : 1n
  const g = gcd(num, den)
  return { num: (sign * num) / g, den: (sign * den) / g }
}

/**
 * Bernoulli numbers B0 … Bm as exact fractions, from the recurrence
 * sum over k = 0 … m of C(m + 1, k) Bk = 0 (so B1 = −1/2).
 */
export function bernoulliNumbers(m: number): Fraction[] {
  const numbers: Fraction[] = [{ num: 1n, den: 1n }]
  for (let n = 1; n <= m; n++) {
    // sum = Σ_{k<n} C(n + 1, k) Bk, then Bn = −sum / (n + 1).
    let num = 0n
    let den = 1n
    let choose = 1n // C(n + 1, 0)
    for (let k = 0; k < n; k++) {
      const b = numbers[k]
      num = num * b.den + choose * b.num * den
      den = den * b.den
      const reduced = reduce(num, den)
      num = reduced.num
      den = reduced.den
      choose = (choose * BigInt(n + 1 - k)) / BigInt(k + 1)
    }
    numbers.push(reduce(-num, den * BigInt(n + 1)))
  }
  return numbers
}

/** The indexes of the first count Bernoulli numbers that aren't 0: 0, 1, 2, 4, 6, 8, … (B3, B5, B7 … are all 0). */
export function nonzeroBernoulliIndexes(count: number): number[] {
  return Array.from({ length: count }, (_, i) => (i < 2 ? i : 2 * (i - 1)))
}

export function formatFraction({ num, den }: Fraction): string {
  const sign = num < 0n ? '\u2212' : ''
  const top = (num < 0n ? -num : num).toString()
  return den === 1n ? sign + top : `${sign}${top}/${den.toString()}`
}

/** The first count primes, by trial division. */
export function primes(count: number): number[] {
  const found: number[] = []
  for (let candidate = 2; found.length < count; candidate++) {
    if (found.every((p) => p * p > candidate || candidate % p !== 0)) found.push(candidate)
  }
  return found
}

export function isPrime(n: number): boolean {
  if (n < 2) return false
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false
  return true
}
