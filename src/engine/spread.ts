// Moves pins that sit too close apart just far enough that their dots don't
// touch, so each name reads as its own pin's. All sizes are in CSS pixels.

export interface Point {
  x: number
  y: number
}

/** The accent ring drawn round each dot, beyond its edge (WorldMap.css box-shadow): keep in step. */
const RING = 3.5
/**
 * Map kept between two pins' rings: enough that a highlighted pin (hovered,
 * focused or open: scaled by 1.15 with a wider ring, WorldMap.css) still
 * doesn't touch its neighbour.
 */
const DOT_GAP = 4

/** The diameter a pin covers on screen: its dot of diameter `dot` and the ring round it. */
export const pinSize = (dot: number): number => dot + 2 * RING

/** The least distance between two pins' centres, for dots of diameter `dot`: their rings don't touch. */
export const pinSpacing = (dot: number): number => pinSize(dot) + DOT_GAP

/**
 * Pushes apart every pair of points nearer than `spacing`, each along the line
 * between them, so the cluster keeps its shape and each point moves as little
 * as it can. Points stay inside the map (`width` by `height`). Points already
 * far enough apart don't move.
 */
export function spreadPins(points: readonly Point[], spacing: number, width: number, height: number): Point[] {
  const spread = points.map(({ x, y }) => ({ x, y }))
  const half = spacing / 2
  const clamp = (value: number, max: number) => Math.min(Math.max(value, Math.min(half, max / 2)), Math.max(max - half, max / 2))
  for (let pass = 0; pass < 200; pass++) {
    let moved = false
    for (let i = 0; i < spread.length; i++) {
      for (let j = i + 1; j < spread.length; j++) {
        const [a, b] = [spread[i], spread[j]]
        const d = Math.hypot(b.x - a.x, b.y - a.y)
        if (d >= spacing - 1e-6) continue
        // Two points on the same spot have no line between them: split them sideways.
        const [ux, uy] = d > 0 ? [(b.x - a.x) / d, (b.y - a.y) / d] : [1, 0]
        // A hair past half the gap each, so the pair ends up clear rather than just touching.
        const push = (spacing - d) / 2 + 1e-3
        a.x = clamp(a.x - ux * push, width)
        a.y = clamp(a.y - uy * push, height)
        b.x = clamp(b.x + ux * push, width)
        b.y = clamp(b.y + uy * push, height)
        moved = true
      }
    }
    if (!moved) break
  }
  return spread
}
