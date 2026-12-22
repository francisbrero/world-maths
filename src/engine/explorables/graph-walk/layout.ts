import type { GraphEdge, GraphNode } from './graph'

/** The drawing is 100 wide and HEIGHT tall (3:2, the figure frame's shape); node y (0 to 100) is scaled to it. */
export const HEIGHT = 200 / 3
/** Gap between twin edges joining the same two nodes. */
const SPREAD = 7

export const point = (node: GraphNode) => ({ x: node.x, y: (node.y * HEIGHT) / 100 })

export interface EdgeShape {
  d: string
  /** The edge as a polyline, for keeping labels off it. */
  points: { x: number; y: number }[]
  /** The edge's middle, for its crossing number. */
  mid: { x: number; y: number }
  /** The node the path is drawn from. */
  drawnFrom: string
}

/** One path per edge; twin edges between the same nodes bow apart. */
export function edgeShapes(nodes: GraphNode[], edges: GraphEdge[]): EdgeShape[] {
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const groups = new Map<string, number[]>()
  edges.forEach(([from, to], index) => {
    const key = from < to ? `${from}\u0000${to}` : `${to}\u0000${from}`
    const group = groups.get(key)
    if (group) group.push(index)
    else groups.set(key, [index])
  })
  const shapes: EdgeShape[] = []
  for (const group of groups.values()) {
    group.forEach((index, position) => {
      const [from, to] = edges[index]
      const [a, b] = from < to ? [from, to] : [to, from]
      const p = point(byId.get(a) as GraphNode)
      const q = point(byId.get(b) as GraphNode)
      const length = Math.hypot(q.x - p.x, q.y - p.y) || 1
      const normal = { x: -(q.y - p.y) / length, y: (q.x - p.x) / length }
      const offset = (position - (group.length - 1) / 2) * SPREAD
      const mid = { x: (p.x + q.x) / 2 + normal.x * offset, y: (p.y + q.y) / 2 + normal.y * offset }
      const c = { x: mid.x * 2 - (p.x + q.x) / 2, y: mid.y * 2 - (p.y + q.y) / 2 }
      const d = offset === 0 ? `M ${p.x} ${p.y} L ${q.x} ${q.y}` : `M ${p.x} ${p.y} Q ${c.x} ${c.y} ${q.x} ${q.y}`
      const points =
        offset === 0
          ? [p, q]
          : Array.from({ length: 17 }, (_, i) => {
              const t = i / 16
              const [u, v, w] = [(1 - t) * (1 - t), 2 * t * (1 - t), t * t]
              return { x: u * p.x + v * c.x + w * q.x, y: u * p.y + v * c.y + w * q.y }
            })
      shapes[index] = { d, points, mid, drawnFrom: a }
    })
  }
  return shapes
}

export type LabelSide = 'above' | 'below' | 'left' | 'right'

/** Label lettering, in drawing units (font-size of .graph-walk__label). */
export const LABEL_SIZE = 3.7

/**
 * How far a tap question's hotspot reaches from its centre, in drawing units (the drawing is 100 wide).
 * A hotspot is at least 44px across, and a phone's card shows the figure at least 340px wide
 * (358px on a 390px screen), so its ring reaches 22px, at most 6.5 units, from the dot.
 */
export const TAP_RING = (22 / 340) * 100

/** In a figure, a name keeps this far from its dot: clear of a tap ring, with a little paper between. */
export const FIGURE_LABEL_GAP = TAP_RING + 1

/** In the interactive drawing, where there are no rings, a name sits close to its dot. */
export const INTERACTIVE_LABEL_GAP = 3.7

export interface LabelPlace {
  side: LabelSide
  /** Where the text is drawn: its anchor point and baseline. */
  x: number
  y: number
  anchor: 'middle' | 'start' | 'end'
  /** The room the lettering takes, roughly. */
  box: { left: number; top: number; right: number; bottom: number }
}

/**
 * A name beside its dot, its nearest edge `gap` from the dot's centre. The lettering's box is estimated:
 * Fraunces at weight 600 runs under 0.62 em a letter, 0.97 em above the baseline and 0.24 em below.
 */
export function labelPlace(side: LabelSide, at: { x: number; y: number }, text: string, gap: number): LabelPlace {
  const s = LABEL_SIZE
  const width = text.length * 0.62 * s
  const [up, down] = [0.97 * s, 0.24 * s]
  const middle = at.y + (up - down) / 2
  switch (side) {
    case 'above': {
      const y = at.y - gap - down
      return { side, x: at.x, y, anchor: 'middle', box: { left: at.x - width / 2, top: y - up, right: at.x + width / 2, bottom: at.y - gap } }
    }
    case 'below': {
      const y = at.y + gap + up
      return { side, x: at.x, y, anchor: 'middle', box: { left: at.x - width / 2, top: at.y + gap, right: at.x + width / 2, bottom: y + down } }
    }
    case 'left':
      return { side, x: at.x - gap, y: middle, anchor: 'end', box: { left: at.x - gap - width, top: middle - up, right: at.x - gap, bottom: middle + down } }
    case 'right':
      return { side, x: at.x + gap, y: middle, anchor: 'start', box: { left: at.x + gap, top: middle - up, right: at.x + gap + width, bottom: middle + down } }
  }
}

type Box = LabelPlace['box']

/** Whether the segment from a to b passes through the box (Liang–Barsky clipping). */
function segmentHits(a: { x: number; y: number }, b: { x: number; y: number }, box: Box): boolean {
  const dx = b.x - a.x
  const dy = b.y - a.y
  let t0 = 0
  let t1 = 1
  for (const [p, q] of [
    [-dx, a.x - box.left],
    [dx, box.right - a.x],
    [-dy, a.y - box.top],
    [dy, box.bottom - a.y],
  ]) {
    if (p === 0) {
      if (q < 0) return false
    } else {
      const t = q / p
      if (p < 0) t0 = Math.max(t0, t)
      else t1 = Math.min(t1, t)
      if (t0 > t1) return false
    }
  }
  return true
}

const distanceToBox = (p: { x: number; y: number }, box: Box) =>
  Math.hypot(Math.max(box.left - p.x, 0, p.x - box.right), Math.max(box.top - p.y, 0, p.y - box.bottom))

/**
 * Where each node's name goes. Interactive: close to the dot, above in the top half and below in the bottom
 * half unless the node sets labelSide. Figure: clear of a tap ring round the dot; a node's labelSide is kept,
 * and otherwise the name takes the first side, of above or below (the nearer edge first), then right and left,
 * that fits in the drawing and stays off every line and every other dot's ring.
 */
export function placeLabels(nodes: GraphNode[], shapes: EdgeShape[], mode: 'interactive' | 'figure'): Map<string, LabelPlace> {
  const places = new Map<string, LabelPlace>()
  for (const node of nodes) {
    if (!node.label) continue
    const at = point(node)
    const vertical: LabelSide[] = node.y < 50 ? ['above', 'below'] : ['below', 'above']
    if (mode === 'interactive') {
      places.set(node.id, labelPlace(node.labelSide ?? vertical[0], at, node.label, INTERACTIVE_LABEL_GAP))
      continue
    }
    if (node.labelSide) {
      places.set(node.id, labelPlace(node.labelSide, at, node.label, FIGURE_LABEL_GAP))
      continue
    }
    const options = ([...vertical, 'right', 'left'] as LabelSide[]).map((side) => labelPlace(side, at, node.label as string, FIGURE_LABEL_GAP))
    const fits = (place: LabelPlace) =>
      place.box.left >= 0.5 && place.box.right <= 99.5 && place.box.top >= 0.5 && place.box.bottom <= HEIGHT - 0.5
    // The paper halo round the lettering counts as part of it.
    const halo = (box: Box): Box => ({ left: box.left - 0.6, top: box.top - 0.6, right: box.right + 0.6, bottom: box.bottom + 0.6 })
    const ringClear = (place: LabelPlace) => nodes.every((other) => other === node || distanceToBox(point(other), place.box) >= TAP_RING)
    const clear = (place: LabelPlace) =>
      ringClear(place) &&
      shapes.every((shape) => shape.points.every((p, i) => i === 0 || !segmentHits(shape.points[i - 1], p, halo(place.box))))
    // Best: room, no lines, no rings. Then a line under the name rather than a ring over it.
    places.set(
      node.id,
      options.find((o) => fits(o) && clear(o)) ?? options.find((o) => fits(o) && ringClear(o)) ?? options.find(fits) ?? options[0],
    )
  }
  return places
}

/** Where the four pieces of land sit on the backdrop, in the 0 to 100 box nodes use. */
export const KONIGSBERG_NODES = {
  north: { x: 40, y: 12 },
  south: { x: 40, y: 88 },
  island: { x: 35, y: 50 },
  east: { x: 80, y: 50 },
} as const
