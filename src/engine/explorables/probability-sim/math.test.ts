import { describe, expect, it } from 'vitest'
import {
  diceSumCounts,
  flipCoins,
  longestRun,
  longestRunChances,
  percent,
  playOut,
  pointsChanceA,
  rollDice,
} from './math'

/** A seeded generator, so simulations are repeatable in tests. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

describe('diceSumCounts', () => {
  it('counts the 36 ways two dice make 2 to 12', () => {
    expect(diceSumCounts(2)).toEqual([1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1])
  })

  it('gives one die a flat chance and three dice their 216 ways', () => {
    expect(diceSumCounts(1)).toEqual([1, 1, 1, 1, 1, 1])
    const three = diceSumCounts(3)
    expect(three).toHaveLength(16)
    expect(three.reduce((a, b) => a + b, 0)).toBe(216)
    // totals 9 and 10 with three dice: 25 and 27 ways
    expect(three[9 - 3]).toBe(25)
    expect(three[10 - 3]).toBe(27)
  })

  it('rolls faces from 1 to 6', () => {
    expect(rollDice(2, () => 0)).toEqual([1, 1])
    expect(rollDice(2, () => 0.9999)).toEqual([6, 6])
  })
})

describe('pointsChanceA', () => {
  it('matches the shares of a 64 stake for a first-to-3 game', () => {
    // A leads 2–1: A needs 1, B needs 2 → 3/4, so 48 of 64
    expect(pointsChanceA(1, 2)).toEqual({ num: 3, den: 4 })
    // A leads 2–0: A needs 1, B needs 3 → 7/8, so 56 of 64
    expect(pointsChanceA(1, 3)).toEqual({ num: 7, den: 8 })
    // A leads 1–0: A needs 2, B needs 3 → 11/16, so 44 of 64
    expect(pointsChanceA(2, 3)).toEqual({ num: 11, den: 16 })
    // level: an even split
    expect(pointsChanceA(2, 2)).toEqual({ num: 1, den: 2 })
  })

  it('agrees with listing every way the game can end', () => {
    // Exact chance by recursion over the next round.
    const chance = (na: number, nb: number): number =>
      na === 0 ? 1 : nb === 0 ? 0 : (chance(na - 1, nb) + chance(na, nb - 1)) / 2
    for (let na = 1; na <= 6; na++) {
      for (let nb = 1; nb <= 6; nb++) {
        const { num, den } = pointsChanceA(na, nb)
        expect(num / den).toBeCloseTo(chance(na, nb), 12)
      }
    }
  })

  it('plays a game out to its end', () => {
    const rounds = playOut(2, 1, 3, () => 0.7) // B wins every round
    expect(rounds).toEqual(['B', 'B'])
    expect(playOut(2, 1, 3, () => 0.1)).toEqual(['A'])
  })

  it('settles near the fair split over many games', () => {
    const rng = mulberry32(7)
    let aWins = 0
    for (let i = 0; i < 20000; i++) if (playOut(2, 1, 3, rng).at(-1) === 'A') aWins++
    expect(aWins / 20000).toBeCloseTo(0.75, 1)
  })
})

describe('longest runs', () => {
  it('finds the longest run of the same face', () => {
    expect(longestRun(['H', 'T', 'T', 'T', 'H', 'H'])).toEqual({ length: 3, start: 1 })
    expect(longestRun(['H', 'H', 'T', 'T'])).toEqual({ length: 2, start: 0 })
    expect(longestRun(['T'])).toEqual({ length: 1, start: 0 })
  })

  it('gives the exact chances for 4 flips: 2, 8, 4 and 2 of the 16 sequences', () => {
    expect(longestRunChances(4)).toEqual([2 / 16, 8 / 16, 4 / 16, 2 / 16])
  })

  it('agrees with listing every sequence, up to 12 flips', () => {
    for (let n = 1; n <= 12; n++) {
      const counts = new Array(n).fill(0)
      for (let mask = 0; mask < 2 ** n; mask++) {
        const flips = Array.from({ length: n }, (_, i) => ((mask >> i) & 1 ? 'H' : 'T') as 'H' | 'T')
        counts[longestRun(flips).length - 1]++
      }
      longestRunChances(n).forEach((p, i) => expect(p).toBeCloseTo(counts[i] / 2 ** n, 12))
    }
  })

  it('makes 4 the most likely longest run in 20 flips, at about 31%', () => {
    const chances = longestRunChances(20)
    expect(chances.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12)
    expect(chances.indexOf(Math.max(...chances))).toBe(3)
    expect(chances[3]).toBeCloseTo(0.31, 2)
  })

  it('flips both faces', () => {
    expect(flipCoins(3, () => 0.2)).toEqual(['H', 'H', 'H'])
    expect(flipCoins(2, () => 0.8)).toEqual(['T', 'T'])
  })
})

describe('percent', () => {
  it('keeps one decimal', () => {
    expect(percent(1 / 6)).toBe('16.7%')
    expect(percent(0.75)).toBe('75%')
  })
})
