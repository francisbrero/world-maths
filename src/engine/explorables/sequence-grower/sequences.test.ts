import { describe, expect, it } from 'vitest'
import {
  MAX_TERMS,
  bernoulliNumbers,
  fibonacci,
  fibonacciSquares,
  formatFraction,
  isPrime,
  nonzeroBernoulliIndexes,
  partitionCount,
  partitionsOf,
  pascalRows,
  primes,
} from './sequences'
import { validateSequenceGrower } from './validate'

const choose = (n: number, k: number): number => {
  let result = 1
  for (let i = 1; i <= k; i++) result = (result * (n - k + i)) / i
  return result
}

describe('fibonacci', () => {
  it('adds the two terms before', () => {
    expect(fibonacci(12)).toEqual([1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144])
    expect(fibonacci(MAX_TERMS.fibonacci).at(-1)).toBe(6765)
  })

  it('lays the squares edge to edge in an F(n) by F(n + 1) rectangle, with the spiral joined up', () => {
    for (let n = 2; n <= 12; n++) {
      const squares = fibonacciSquares(n)
      const f = fibonacci(n + 1)
      const width = Math.max(...squares.map((s) => s.x + s.size)) - Math.min(...squares.map((s) => s.x))
      const height = Math.max(...squares.map((s) => s.y + s.size)) - Math.min(...squares.map((s) => s.y))
      expect([width, height].sort((a, b) => a - b)).toEqual([f[n - 1], f[n]])
      // The squares fill the rectangle exactly: no overlaps, no gaps.
      expect(squares.reduce((area, s) => area + s.size ** 2, 0)).toBe(width * height)
      for (let i = 0; i < squares.length; i++) {
        for (let j = i + 1; j < squares.length; j++) {
          const [a, b] = [squares[i], squares[j]]
          const overlap = a.x < b.x + b.size && b.x < a.x + a.size && a.y < b.y + b.size && b.y < a.y + a.size
          expect(overlap).toBe(false)
        }
      }
      for (let i = 0; i + 1 < squares.length; i++) expect(squares[i].arc.to).toEqual(squares[i + 1].arc.from)
    }
  })
})

describe('pascal', () => {
  it('builds each number from the two above it', () => {
    const rows = pascalRows(MAX_TERMS.pascal)
    expect(rows[5]).toEqual([1, 5, 10, 10, 5, 1])
    rows.forEach((row, n) => {
      expect(row).toEqual(row.map((_, k) => choose(n, k)))
      expect(row.reduce((a, b) => a + b, 0)).toBe(2 ** n)
    })
  })
})

describe('partitions', () => {
  it('lists every way to write n as a sum, largest parts first', () => {
    expect(partitionsOf(4)).toEqual([[4], [3, 1], [2, 2], [2, 1, 1], [1, 1, 1, 1]])
  })

  it('counts p(n) the same way it lists them: 1, 2, 3, 5, 7, 11, 15, 22, 30, 42', () => {
    const counts = Array.from({ length: 10 }, (_, i) => partitionCount(i + 1))
    expect(counts).toEqual([1, 2, 3, 5, 7, 11, 15, 22, 30, 42])
    for (let n = 1; n <= 10; n++) {
      const ways = partitionsOf(n)
      expect(ways).toHaveLength(counts[n - 1])
      expect(new Set(ways.map((w) => w.join('+'))).size).toBe(ways.length)
      for (const parts of ways) {
        expect(parts.reduce((a, b) => a + b, 0)).toBe(n)
        expect(parts.every((part, i) => i === 0 || part <= parts[i - 1])).toBe(true)
      }
    }
    expect(partitionCount(100)).toBe(190569292)
  })
})

describe('bernoulli', () => {
  it('computes the numbers exactly', () => {
    const b = bernoulliNumbers(20).map(formatFraction)
    expect(b.slice(0, 9)).toEqual(['1', '\u22121/2', '1/6', '0', '\u22121/30', '0', '1/42', '0', '\u22121/30'])
    expect(b[10]).toBe('5/66')
    expect(b[12]).toBe('\u2212691/2730')
    expect(b[14]).toBe('7/6')
    expect(b[20]).toBe('\u2212174611/330')
    for (let odd = 3; odd <= 19; odd += 2) expect(b[odd]).toBe('0')
  })

  it('skips the zero ones', () => {
    expect(nonzeroBernoulliIndexes(MAX_TERMS.bernoulli)).toEqual([0, 1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20])
  })
})

describe('primes', () => {
  it('finds the 25 primes below 100', () => {
    const found = primes(MAX_TERMS.primes)
    expect(found.slice(0, 10)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29])
    expect(found.at(-1)).toBe(97)
    expect(found).toEqual(Array.from({ length: 100 }, (_, i) => i).filter(isPrime))
    expect(isPrime(1)).toBe(false)
    expect(isPrime(91)).toBe(false)
  })
})

describe('validateSequenceGrower', () => {
  it('accepts each sequence up to its cap', () => {
    for (const [sequence, max] of Object.entries(MAX_TERMS)) {
      expect(validateSequenceGrower({ sequence, terms: 2 })).toBeNull()
      expect(validateSequenceGrower({ sequence, terms: max })).toBeNull()
      expect(validateSequenceGrower({ sequence, terms: max + 1 })).toMatch(/terms/)
    }
  })

  it('rejects an unknown sequence and odd term counts', () => {
    expect(validateSequenceGrower({ sequence: 'squares', terms: 5 })).toMatch(/sequence must be/)
    expect(validateSequenceGrower({ sequence: 'primes', terms: 1 })).toMatch(/terms/)
    expect(validateSequenceGrower({ sequence: 'primes', terms: 2.5 })).toMatch(/terms/)
    expect(validateSequenceGrower({ sequence: 'primes' })).toMatch(/terms/)
  })
})
