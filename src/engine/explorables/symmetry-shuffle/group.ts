// The maths behind the symmetry-shuffle widget: the moves of a shape (or of
// the roots of xⁿ = 1) and how they combine. Every move is a permutation:
// perm[t] is where the token that started at position t ends up.

export type Shape = 'triangle' | 'square' | 'roots-of-unity'
export const SHAPES: readonly Shape[] = ['triangle', 'square', 'roots-of-unity']

export type Element = {
  key: string
  perm: number[]
  /** In a sentence: "a 120° turn", "a flip across the vertical axis", "the move ζ → ζ³". */
  name: string
  /** Turn: degrees clockwise. Flip: the mirror line's angle, clockwise from vertical. Power: k. */
  kind: 'turn' | 'flip' | 'power'
  value: number
}

export type Move = { label: string; ariaLabel: string; element: Element }

export type Group = {
  shape: Shape
  /** Corners of the polygon, or n for the roots of xⁿ = 1. */
  n: number
  elements: Element[]
  identity: Element
  /** The buttons: turn and flip for a polygon, every ζ → ζᵏ but the identity for the roots. */
  moves: Move[]
  /** Where each position sits, on a unit circle, y down. */
  positions: { x: number; y: number }[]
  tokens: string[]
}

const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹'
export const sup = (n: number) =>
  String(n)
    .split('')
    .map((d) => SUPERSCRIPT[Number(d)])
    .join('')

const mod = (a: number, n: number) => ((a % n) + n) % n
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))

/** m after g: first g, then m. */
export function compose(m: number[], g: number[]): number[] {
  return g.map((p) => m[p])
}

export function find(group: Group, perm: number[]): Element {
  const key = perm.join(',')
  const found = group.elements.find((e) => e.key === key)
  if (!found) throw new Error(`not a move of this ${group.shape}: ${key}`)
  return found
}

const DIRECTIONS = ['top', 'top-right', 'right', 'bottom-right', 'bottom', 'bottom-left', 'left', 'top-left']
/** 0° is the top, angles go clockwise. */
const direction = (deg: number) => DIRECTIONS[mod(Math.round(deg / 45), 8)]

/**
 * The dihedral group of a regular n-gon: n turns and n flips. Corner x sits at
 * first + x·360/n degrees, clockwise from the top. The element (r, f) sends
 * corner x to x + r (a turn) or to r − x (a flip).
 */
function dihedral(shape: Shape, n: number, first: number): Group {
  const step = 360 / n
  const corner = (x: number) => mod(first + x * step, 360)
  const elements: Element[] = []
  for (let r = 0; r < n; r += 1) {
    const perm = Array.from({ length: n }, (_, x) => mod(x + r, n))
    elements.push({ key: perm.join(','), perm, kind: 'turn', value: r * step, name: r === 0 ? 'no move at all' : `a ${r * step}° turn` })
  }
  for (let r = 0; r < n; r += 1) {
    const perm = Array.from({ length: n }, (_, x) => mod(r - x, n))
    // x ↦ r − x mirrors the angle first + x·step to first + (r − x)·step: the mirror line is at first + r·step/2.
    const axis = mod(first + (r * step) / 2, 180)
    let name: string
    if (axis === 0) name = 'a flip across the vertical axis'
    else if (axis === 90) name = 'a flip across the horizontal axis'
    else {
      const on = Array.from({ length: n }, (_, x) => x).filter((x) => mod(corner(x) - axis, 180) === 0)
      name = `a flip across the line through the ${on.map((x) => direction(corner(x))).join(' and ')} corner${on.length > 1 ? 's' : ''}`
    }
    elements.push({ key: perm.join(','), perm, kind: 'flip', value: axis, name })
  }
  const turn = elements[1]
  const flip = elements.find((e) => e.kind === 'flip' && e.value === 0)!
  const positions = Array.from({ length: n }, (_, x) => {
    const t = (corner(x) * Math.PI) / 180
    return { x: Math.sin(t), y: -Math.cos(t) }
  })
  return {
    shape,
    n,
    elements,
    identity: elements[0],
    moves: [
      { label: `Turn ${step}°`, ariaLabel: `Turn ${step}° clockwise`, element: turn },
      { label: 'Flip', ariaLabel: 'Flip across the vertical axis', element: flip },
    ],
    positions,
    tokens: Array.from({ length: n }, (_, x) => String(x + 1)),
  }
}

/**
 * The roots of xⁿ = 1 and the moves ζ → ζᵏ (k sharing no factor with n): the
 * root ζʲ goes to ζʲᵏ. These are exactly the swaps that keep every equation
 * between the roots with whole-number coefficients true. ζ → ζⁿ⁻¹ is the
 * mirror image, across the horizontal axis.
 */
function roots(n: number): Group {
  const units = Array.from({ length: n - 1 }, (_, i) => i + 1).filter((k) => gcd(k, n) === 1)
  const elements: Element[] = units.map((k) => {
    const perm = Array.from({ length: n }, (_, j) => mod(j * k, n))
    let name = k === 1 ? 'no move at all' : `the move ζ → ζ${sup(k)}`
    if (k === n - 1) name += ', the mirror image across the horizontal axis'
    return { key: perm.join(','), perm, kind: 'power', value: k, name }
  })
  return {
    shape: 'roots-of-unity',
    n,
    elements,
    identity: elements[0],
    moves: elements.slice(1).map((e) => ({ label: `ζ → ζ${sup(e.value)}`, ariaLabel: `Send ζ to ζ to the power ${e.value}`, element: e })),
    positions: Array.from({ length: n }, (_, j) => {
      const t = (2 * Math.PI * j) / n
      return { x: Math.cos(t), y: -Math.sin(t) }
    }),
    tokens: Array.from({ length: n }, (_, j) => (j === 0 ? '1' : j === 1 ? 'ζ' : `ζ${sup(j)}`)),
  }
}

export function makeGroup(shape: Shape, n = 5): Group {
  if (shape === 'triangle') return dihedral('triangle', 3, 0)
  if (shape === 'square') return dihedral('square', 4, -45)
  return roots(n)
}
