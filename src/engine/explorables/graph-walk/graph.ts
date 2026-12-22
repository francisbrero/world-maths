// Graph maths for the graph-walk widget: degrees, connectedness, the test for
// a walk over every edge once, and the state of the player's walk.

export interface GraphNode {
  id: string
  /** Across the drawing, 0 to 100. */
  x: number
  /** Down the drawing, 0 to 100. */
  y: number
  label?: string
  /** Where the label goes. By default above a node in the top half of the drawing, below one in the bottom half. */
  labelSide?: 'above' | 'below' | 'left' | 'right'
}

/** Two node ids. Several edges may join the same pair (Königsberg has two pairs of twin bridges). */
export type GraphEdge = [string, string]

export interface GraphWalkParams {
  nodes: GraphNode[]
  edges: GraphEdge[]
  backdrop?: 'konigsberg'
  /** Show each node's degree. Defaults to on in interactive mode, off in figure mode. */
  showDegrees?: boolean
}

/** How many edge ends touch each node. */
export function degrees(nodes: GraphNode[], edges: GraphEdge[]): Map<string, number> {
  const degree = new Map(nodes.map((node) => [node.id, 0]))
  for (const [from, to] of edges) {
    degree.set(from, (degree.get(from) ?? 0) + 1)
    degree.set(to, (degree.get(to) ?? 0) + 1)
  }
  return degree
}

export function oddNodes(nodes: GraphNode[], edges: GraphEdge[]): string[] {
  const degree = degrees(nodes, edges)
  return nodes.filter((node) => (degree.get(node.id) ?? 0) % 2 === 1).map((node) => node.id)
}

/** True when every node that has an edge can reach every other one. */
export function edgesConnected(nodes: GraphNode[], edges: GraphEdge[]): boolean {
  if (edges.length === 0) return true
  const neighbours = new Map<string, string[]>(nodes.map((node) => [node.id, []]))
  for (const [from, to] of edges) {
    neighbours.get(from)?.push(to)
    neighbours.get(to)?.push(from)
  }
  const seen = new Set<string>([edges[0][0]])
  const queue = [edges[0][0]]
  while (queue.length > 0) {
    const id = queue.pop() as string
    for (const next of neighbours.get(id) ?? []) {
      if (!seen.has(next)) {
        seen.add(next)
        queue.push(next)
      }
    }
  }
  return edges.every(([from, to]) => seen.has(from) && seen.has(to))
}

/** A walk crossing every edge exactly once exists exactly when the edges are connected and 0 or 2 nodes have odd degree. */
export function hasEulerWalk(nodes: GraphNode[], edges: GraphEdge[]): boolean {
  const odd = oddNodes(nodes, edges).length
  return edgesConnected(nodes, edges) && (odd === 0 || odd === 2)
}

/** The player's walk: where it started and the edges crossed, in order (indexes into edges). */
export interface Walk {
  start: string | null
  crossed: number[]
}

export const EMPTY_WALK: Walk = { start: null, crossed: [] }

/** The node the walk is at now, or null before it starts. */
export function currentNode(edges: GraphEdge[], walk: Walk): string | null {
  let at = walk.start
  for (const index of walk.crossed) {
    const [from, to] = edges[index]
    at = at === from ? to : from
  }
  return at
}

/** Edges not crossed yet that touch the node the walk is at. */
export function availableEdges(edges: GraphEdge[], walk: Walk): number[] {
  const at = currentNode(edges, walk)
  if (at === null) return []
  const used = new Set(walk.crossed)
  return edges.flatMap(([from, to], index) => (!used.has(index) && (from === at || to === at) ? [index] : []))
}

/** Crosses an edge from where the walk is; returns the walk unchanged when that edge isn't available. */
export function cross(edges: GraphEdge[], walk: Walk, index: number): Walk {
  if (!availableEdges(edges, walk).includes(index)) return walk
  return { start: walk.start, crossed: [...walk.crossed, index] }
}

/** Undoes the last crossing, or the start when nothing was crossed yet. */
export function undo(walk: Walk): Walk {
  if (walk.crossed.length > 0) return { start: walk.start, crossed: walk.crossed.slice(0, -1) }
  return EMPTY_WALK
}

export type WalkStatus = 'unstarted' | 'walking' | 'stuck' | 'done'

export function walkStatus(edges: GraphEdge[], walk: Walk): WalkStatus {
  if (walk.start === null) return 'unstarted'
  if (walk.crossed.length === edges.length) return 'done'
  return availableEdges(edges, walk).length === 0 ? 'stuck' : 'walking'
}
