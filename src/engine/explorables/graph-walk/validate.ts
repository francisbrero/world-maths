const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const inBox = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100

/** Checks graph-walk params: nodes {id, x, y, label?, labelSide?} in a 0 to 100 box, edges [from, to] between known nodes, backdrop?: 'konigsberg'. */
export function validateGraphWalk(params: Record<string, unknown>): string | null {
  const { nodes, edges, backdrop, showDegrees } = params
  if (!Array.isArray(nodes) || nodes.length < 2) return 'graph-walk: nodes must list at least 2 nodes'
  if (nodes.length > 12) return 'graph-walk: at most 12 nodes'
  const ids = new Set<string>()
  for (const node of nodes) {
    if (!isRecord(node)) return 'graph-walk: each node must be an object'
    if (typeof node.id !== 'string' || node.id === '') return 'graph-walk: each node needs a non-empty id'
    if (ids.has(node.id)) return `graph-walk: duplicate node id "${node.id}"`
    ids.add(node.id)
    if (!inBox(node.x) || !inBox(node.y)) return `graph-walk: node "${node.id}" needs x and y between 0 and 100`
    if (node.label !== undefined && (typeof node.label !== 'string' || node.label === '')) {
      return `graph-walk: node "${node.id}" label must be a non-empty string`
    }
    if (node.labelSide !== undefined && !['above', 'below', 'left', 'right'].includes(node.labelSide as string)) {
      return `graph-walk: node "${node.id}" labelSide must be above, below, left or right`
    }
  }
  if (!Array.isArray(edges) || edges.length < 1) return 'graph-walk: edges must list at least 1 edge'
  if (edges.length > 16) return 'graph-walk: at most 16 edges'
  for (const edge of edges) {
    if (!Array.isArray(edge) || edge.length !== 2) return 'graph-walk: each edge must be [from, to]'
    const [from, to] = edge
    if (typeof from !== 'string' || !ids.has(from) || typeof to !== 'string' || !ids.has(to)) {
      return `graph-walk: edge [${String(from)}, ${String(to)}] names an unknown node`
    }
    if (from === to) return `graph-walk: edge [${from}, ${to}] must join two different nodes`
  }
  if (backdrop !== undefined && backdrop !== 'konigsberg') return "graph-walk: backdrop must be 'konigsberg'"
  if (showDegrees !== undefined && typeof showDegrees !== 'boolean') return 'graph-walk: showDegrees must be true or false'
  return null
}
