import { describe, expect, it } from 'vitest'
import { gap, nearestZ, nearMisses, pythagoreanTriples, solutions } from './powers'

const text = (t: { x: number; y: number; z: number }) => `${t.x},${t.y},${t.z}`

describe('fermat search', () => {
  it('lists every Pythagorean triple up to 20', () => {
    expect(pythagoreanTriples(20).map(text)).toEqual(['3,4,5', '6,8,10', '5,12,13', '9,12,15', '8,15,17', '12,16,20'])
    for (const t of pythagoreanTriples(100)) expect(gap(t)).toBe(0)
    // 52 triples with hypotenuse at most 100
    expect(pythagoreanTriples(100)).toHaveLength(52)
  })

  it('finds no solution for n = 3, 4, 5 up to 100', () => {
    for (const n of [3, 4, 5]) expect(solutions(n, 100)).toEqual([])
    expect(solutions(2, 20)).toHaveLength(pythagoreanTriples(20).length)
  })

  it('finds the near misses 6³ + 8³ = 9³ − 1 and 9³ + 10³ = 12³ + 1', () => {
    const misses = nearMisses(3, 20)
    expect(misses.slice(0, 2).map((t) => [text(t), gap(t)])).toEqual([
      ['6,8,9', -1],
      ['9,10,12', 1],
    ])
    // the next ones (64³ + 94³ = 103³ − 1, 71³ + 138³ = 144³ + 1, 73³ + 144³ = 150³ + 1) need z above 100
    expect(nearMisses(3, 100).filter((t) => Math.abs(gap(t)) === 1).map(text)).toEqual(['6,8,9', '9,10,12'])
    expect(nearMisses(3, 150).filter((t) => Math.abs(gap(t)) === 1).map(text)).toEqual(['6,8,9', '9,10,12', '64,94,103', '71,138,144', '73,144,150'])
  })

  it('picks the nearest z, above y only when asked', () => {
    expect(nearestZ(3, 4, 2)).toBe(5)
    expect(nearestZ(6, 8, 3)).toBe(9)
    // 1 + 1000 is 1 from 10³
    expect(nearestZ(1, 10, 3)).toBe(10)
    expect(nearestZ(1, 10, 3, 11)).toBe(11)
    expect(nearestZ(5, 100, 3)).toBe(100)
  })
})
