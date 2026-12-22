import { describe, expect, it } from 'vitest'
import { moveItem, sameOrder, shuffleOrder } from './order'

describe('moveItem', () => {
  it('moves an item down, up, and to either end', () => {
    expect(moveItem(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd'])
    expect(moveItem(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c'])
    expect(moveItem(['a', 'b', 'c', 'd'], 1, 3)).toEqual(['a', 'c', 'd', 'b'])
    expect(moveItem(['a', 'b', 'c', 'd'], 2, 0)).toEqual(['c', 'a', 'b', 'd'])
  })

  it('leaves the list it was given alone', () => {
    const list = ['a', 'b', 'c']
    moveItem(list, 0, 2)
    expect(list).toEqual(['a', 'b', 'c'])
  })
})

describe('shuffleOrder', () => {
  const items = ['a', 'b', 'c', 'd']

  it('never returns the items in their given order, whatever the random numbers', () => {
    // Every sequence of Math.random results in a grid, including the ones that keep the order.
    const values = [0, 0.2, 0.4, 0.6, 0.8, 0.999]
    for (const a of values)
      for (const b of values)
        for (const c of values) {
          const seq = [a, b, c]
          const shuffled = shuffleOrder(items, () => seq.shift() ?? 0)
          expect(sameOrder(shuffled, items)).toBe(false)
          expect([...shuffled].sort()).toEqual(items)
        }
  })

  it('never returns two or three items in order either', () => {
    for (const a of [0, 0.5, 0.999])
      for (const b of [0, 0.5, 0.999]) {
        const seq = [a, b]
        expect(shuffleOrder(['x', 'y', 'z'], () => seq.shift() ?? 0)).not.toEqual(['x', 'y', 'z'])
      }
    expect(shuffleOrder(['x', 'y'], () => 0.999)).toEqual(['y', 'x'])
  })
})
