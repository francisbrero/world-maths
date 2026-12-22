import { describe, expect, it } from 'vitest'
import { compose, find, makeGroup, type Group } from './group'

const close = (a: number, b: number) => Math.abs(a - b) < 1e-9

/** Every move reached from the start by the buttons, breadth first. */
function reachable(group: Group): Set<string> {
  const seen = new Set([group.identity.key])
  const queue = [group.identity.perm]
  while (queue.length) {
    const g = queue.shift()!
    for (const m of group.moves) {
      const next = compose(m.element.perm, g)
      if (!seen.has(next.join(','))) {
        seen.add(next.join(','))
        queue.push(next)
      }
    }
  }
  return seen
}

const GROUPS: [string, Group, number][] = [
  ['triangle', makeGroup('triangle'), 6],
  ['square', makeGroup('square'), 8],
  ['roots of x⁵ = 1', makeGroup('roots-of-unity', 5), 4],
  ['roots of x⁷ = 1', makeGroup('roots-of-unity', 7), 6],
  ['roots of x⁸ = 1', makeGroup('roots-of-unity', 8), 4],
  ['roots of x¹² = 1', makeGroup('roots-of-unity', 12), 4],
]

describe.each(GROUPS)('%s', (_, group, order) => {
  it(`has ${order} different moves`, () => {
    expect(group.elements).toHaveLength(order)
    expect(new Set(group.elements.map((e) => e.key)).size).toBe(order)
    for (const e of group.elements) expect([...e.perm].sort((a, b) => a - b)).toEqual(group.tokens.map((_, i) => i))
  })

  it('is a group: closed, with the identity and an undo for every move', () => {
    for (const a of group.elements) {
      expect(find(group, compose(a.perm, group.identity.perm)).key).toBe(a.key)
      expect(group.elements.some((b) => compose(b.perm, a.perm).join(',') === group.identity.key)).toBe(true)
      for (const b of group.elements) expect(() => find(group, compose(a.perm, b.perm))).not.toThrow()
    }
  })

  it('reaches every move from the buttons, so "all found" is always possible', () => {
    expect(reachable(group).size).toBe(order)
  })
})

describe('polygons', () => {
  it('turn n times or flip twice and you are back where you started', () => {
    for (const group of [makeGroup('triangle'), makeGroup('square')]) {
      const [turn, flip] = group.moves.map((m) => m.element.perm)
      let g = group.identity.perm
      for (let i = 0; i < group.n; i += 1) g = compose(turn, g)
      expect(g.join(',')).toBe(group.identity.key)
      expect(compose(flip, flip).join(',')).toBe(group.identity.key)
      // flip, then turn = turn back, then flip
      let back = group.identity.perm
      for (let i = 0; i < group.n - 1; i += 1) back = compose(turn, back)
      expect(compose(turn, flip).join(',')).toBe(compose(flip, back).join(','))
    }
  })

  it('moves corners only to corners at the same distances: every move is a symmetry of the shape', () => {
    for (const group of [makeGroup('triangle'), makeGroup('square')]) {
      const P = group.positions
      const d = (i: number, j: number) => Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y)
      for (const e of group.elements) for (let i = 0; i < group.n; i += 1) for (let j = 0; j < group.n; j += 1) expect(close(d(i, j), d(e.perm[i], e.perm[j]))).toBe(true)
    }
  })

  it('names each move by what it does: the turn angle, or the mirror line it reflects across', () => {
    for (const group of [makeGroup('triangle'), makeGroup('square')]) {
      for (const e of group.elements) {
        // Rotate (clockwise, y down) or reflect each corner as named, and it lands where the move sends it.
        const t = (e.value * Math.PI) / 180
        group.positions.forEach((p, x) => {
          const q = group.positions[e.perm[x]]
          let image: { x: number; y: number }
          if (e.kind === 'turn') image = { x: p.x * Math.cos(t) - p.y * Math.sin(t), y: p.x * Math.sin(t) + p.y * Math.cos(t) }
          else {
            const u = { x: Math.sin(t), y: -Math.cos(t) } // the mirror line's direction
            const k = 2 * (p.x * u.x + p.y * u.y)
            image = { x: k * u.x - p.x, y: k * u.y - p.y }
          }
          expect(close(image.x, q.x) && close(image.y, q.y), `${group.shape} ${e.name}, corner ${x + 1}`).toBe(true)
        })
      }
    }
  })

  it('has readable names', () => {
    expect(makeGroup('triangle').elements.map((e) => e.name)).toEqual([
      'no move at all',
      'a 120° turn',
      'a 240° turn',
      'a flip across the vertical axis',
      'a flip across the line through the bottom-left corner',
      'a flip across the line through the bottom-right corner',
    ])
    expect(makeGroup('square').elements.filter((e) => e.kind === 'flip').map((e) => e.name)).toEqual([
      'a flip across the line through the top-left and bottom-right corners',
      'a flip across the vertical axis',
      'a flip across the line through the top-right and bottom-left corners',
      'a flip across the horizontal axis',
    ])
    expect(makeGroup('square').moves.map((m) => m.label)).toEqual(['Turn 90°', 'Flip'])
  })
})

describe('roots of unity', () => {
  it('moves ζʲ to ζʲᵏ for k sharing no factor with n', () => {
    const g = makeGroup('roots-of-unity', 5)
    expect(g.elements.map((e) => e.value)).toEqual([1, 2, 3, 4])
    expect(find(g, [0, 2, 4, 1, 3]).name).toBe('the move ζ → ζ²')
    expect(makeGroup('roots-of-unity', 12).elements.map((e) => e.value)).toEqual([1, 5, 7, 11])
    expect(g.tokens).toEqual(['1', 'ζ', 'ζ²', 'ζ³', 'ζ⁴'])
  })

  it('keeps products: the move sends ζⁱ·ζʲ to the product of the images', () => {
    for (const n of [5, 7, 8, 9, 12]) {
      const g = makeGroup('roots-of-unity', n)
      for (const e of g.elements) for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) expect(e.perm[(i + j) % n]).toBe((e.perm[i] + e.perm[j]) % n)
    }
  })

  it('combines ζ → ζᵃ then ζ → ζᵇ into ζ → ζᵃᵇ', () => {
    const g = makeGroup('roots-of-unity', 7)
    const [a, b] = [g.elements.find((e) => e.value === 3)!, g.elements.find((e) => e.value === 5)!]
    expect(find(g, compose(b.perm, a.perm)).value).toBe((3 * 5) % 7)
  })

  it('ζ → ζⁿ⁻¹ is the mirror image across the horizontal axis', () => {
    const g = makeGroup('roots-of-unity', 5)
    const mirror = g.elements.find((e) => e.value === 4)!
    expect(mirror.name).toBe('the move ζ → ζ⁴, the mirror image across the horizontal axis')
    g.positions.forEach((p, j) => {
      const q = g.positions[mirror.perm[j]]
      expect(close(q.x, p.x) && close(q.y, -p.y)).toBe(true)
    })
  })

  it('puts the roots on the unit circle, 1 on the right and ζ a fifth of a turn anticlockwise', () => {
    const g = makeGroup('roots-of-unity', 5)
    expect(close(g.positions[0].x, 1) && close(g.positions[0].y, 0)).toBe(true)
    expect(close(g.positions[1].x, Math.cos((2 * Math.PI) / 5))).toBe(true)
    expect(close(g.positions[1].y, -Math.sin((2 * Math.PI) / 5))).toBe(true)
  })
})
