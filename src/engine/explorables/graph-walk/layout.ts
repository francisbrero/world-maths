import type { GraphEdge, GraphNode } from './graph'

/** The drawing is 100 wide and HEIGHT tall (3:2, the figure frame's shape); node y (0 to 100) is scaled to it. */
export const HEIGHT = 200 / 3
/** Gap between twin edges joining the same two nodes. */
const SPREAD = 7

export const point = (node: GraphNode) => ({ x: node.x, y: (node.y * HEIGHT) / 100 })

export interface EdgeShape {
  d: string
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
      const d =
        offset === 0
          ? `M ${p.x} ${p.y} L ${q.x} ${q.y}`
          : `M ${p.x} ${p.y} Q ${mid.x * 2 - (p.x + q.x) / 2} ${mid.y * 2 - (p.y + q.y) / 2} ${q.x} ${q.y}`
      shapes[index] = { d, mid, drawnFrom: a }
    })
  }
  return shapes
}

/** Where the four pieces of land sit on the backdrop, in the 0 to 100 box nodes use. */
export const KONIGSBERG_NODES = {
  north: { x: 40, y: 12 },
  south: { x: 40, y: 88 },
  island: { x: 35, y: 50 },
  east: { x: 80, y: 50 },
} as const
