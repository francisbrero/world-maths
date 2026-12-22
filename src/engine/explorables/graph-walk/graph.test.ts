import { describe, expect, it } from 'vitest'
import {
  EMPTY_WALK,
  availableEdges,
  cross,
  currentNode,
  degrees,
  edgesConnected,
  hasEulerWalk,
  oddNodes,
  undo,
  walkStatus,
  type GraphEdge,
  type GraphNode,
  type Walk,
} from './graph'
import { KONIGSBERG_NODES, edgeShapes } from './layout'
import { validateGraphWalk } from './validate'

// The seven bridges: two from each bank to the island, one from the island to the
// land between the river's arms, one from each bank to that land.
const nodes: GraphNode[] = [
  { id: 'north', ...KONIGSBERG_NODES.north, label: 'North' },
  { id: 'south', ...KONIGSBERG_NODES.south, label: 'South' },
  { id: 'island', ...KONIGSBERG_NODES.island, label: 'Island' },
  { id: 'east', ...KONIGSBERG_NODES.east, label: 'East' },
]
const bridges: GraphEdge[] = [
  ['north', 'island'],
  ['north', 'island'],
  ['south', 'island'],
  ['south', 'island'],
  ['island', 'east'],
  ['north', 'east'],
  ['south', 'east'],
]

const house: GraphNode[] = ['a', 'b', 'c', 'd', 'e'].map((id, i) => ({ id, x: i * 20, y: i * 20 }))
const houseEdges: GraphEdge[] = [
  ['a', 'b'],
  ['b', 'c'],
  ['c', 'd'],
  ['d', 'a'],
  ['a', 'c'],
  ['b', 'd'],
  ['c', 'e'],
  ['d', 'e'],
]

/** Every walk from every start, by brute force: can one cross every edge once? */
function someWalkCrossesAll(graphNodes: GraphNode[], edges: GraphEdge[]): boolean {
  const search = (walk: Walk): boolean =>
    walkStatus(edges, walk) === 'done' || availableEdges(edges, walk).some((index) => search(cross(edges, walk, index)))
  return graphNodes.some((node) => search({ start: node.id, crossed: [] }))
}

describe('graph maths', () => {
  it('gives the bridges graph degrees 5, 3, 3 and 3', () => {
    const degree = degrees(nodes, bridges)
    expect(Object.fromEntries(degree)).toEqual({ north: 3, south: 3, island: 5, east: 3 })
    expect(oddNodes(nodes, bridges)).toHaveLength(4)
    expect(edgesConnected(nodes, bridges)).toBe(true)
  })

  it('finds no walk over all seven bridges, by the degree rule and by trying every walk', () => {
    expect(hasEulerWalk(nodes, bridges)).toBe(false)
    expect(someWalkCrossesAll(nodes, bridges)).toBe(false)
  })

  it('finds a walk once an eighth bridge joins two odd pieces of land', () => {
    const eight: GraphEdge[] = [...bridges, ['north', 'south']]
    expect(oddNodes(nodes, eight)).toEqual(['island', 'east'])
    expect(hasEulerWalk(nodes, eight)).toBe(true)
    expect(someWalkCrossesAll(nodes, eight)).toBe(true)
  })

  it('agrees with brute force on the house drawn in one stroke', () => {
    expect(oddNodes(house, houseEdges)).toEqual(['a', 'b'])
    expect(hasEulerWalk(house, houseEdges)).toBe(true)
    expect(someWalkCrossesAll(house, houseEdges)).toBe(true)
  })

  it('needs the edges to be connected', () => {
    const triangles: GraphEdge[] = [
      ['a', 'b'],
      ['b', 'c'],
      ['c', 'a'],
      ['d', 'e'],
      ['e', 'd'],
    ]
    expect(oddNodes(house, triangles)).toEqual([])
    expect(edgesConnected(house, triangles)).toBe(false)
    expect(hasEulerWalk(house, triangles)).toBe(false)
  })

  it('walks from node to node, only along uncrossed edges that touch the current node', () => {
    const start: Walk = { start: 'island', crossed: [] }
    expect(currentNode(bridges, EMPTY_WALK)).toBeNull()
    expect(availableEdges(bridges, start)).toEqual([0, 1, 2, 3, 4])
    const one = cross(bridges, start, 0)
    expect(currentNode(bridges, one)).toBe('north')
    expect(availableEdges(bridges, one)).toEqual([1, 5])
    expect(cross(bridges, one, 0)).toBe(one) // already crossed
    expect(cross(bridges, one, 6)).toBe(one) // doesn't touch the north bank
    const back = cross(bridges, one, 1)
    expect(currentNode(bridges, back)).toBe('island')
  })

  it('reports stuck, done and unstarted walks, and undoes a step at a time', () => {
    expect(walkStatus(bridges, EMPTY_WALK)).toBe('unstarted')
    // island → north → east → island → south → east: stuck, two bridges left.
    let walk: Walk = { start: 'island', crossed: [] }
    for (const index of [0, 5, 4, 2, 6]) walk = cross(bridges, walk, index)
    expect(walk.crossed).toEqual([0, 5, 4, 2, 6])
    expect(currentNode(bridges, walk)).toBe('east')
    expect(walkStatus(bridges, walk)).toBe('stuck')
    expect(walkStatus(bridges, undo(walk))).toBe('walking')
    expect(undo({ start: 'island', crossed: [] })).toEqual(EMPTY_WALK)

    let full: Walk = { start: 'a', crossed: [] }
    for (const index of [0, 1, 6, 7, 2, 4, 3, 5]) full = cross(houseEdges, full, index)
    expect(full.crossed).toHaveLength(8)
    expect(walkStatus(houseEdges, full)).toBe('done')
    expect(currentNode(houseEdges, full)).toBe('b')
  })

  it('bows twin bridges apart and keeps single ones straight', () => {
    const shapes = edgeShapes(nodes, bridges)
    expect(shapes[0].d).not.toBe(shapes[1].d)
    expect(shapes[0].d).toContain(' Q ')
    expect(shapes[4].d).toContain(' L ')
    // The twins' middles sit either side of the straight line's middle.
    const straight = { x: (40 + 35) / 2, y: ((12 + 50) * (2 / 3)) / 2 }
    expect((shapes[0].mid.x + shapes[1].mid.x) / 2).toBeCloseTo(straight.x)
    expect((shapes[0].mid.y + shapes[1].mid.y) / 2).toBeCloseTo(straight.y)
  })
})

describe('validateGraphWalk', () => {
  const ok = { nodes, edges: bridges, backdrop: 'konigsberg' }

  it('accepts the bridges', () => {
    expect(validateGraphWalk(ok)).toBeNull()
    expect(validateGraphWalk({ nodes: house, edges: houseEdges })).toBeNull()
  })

  it.each([
    ['too few nodes', { ...ok, nodes: [nodes[0]] }],
    ['a duplicate id', { ...ok, nodes: [...nodes, nodes[0]] }],
    ['a node outside the box', { ...ok, nodes: [...nodes.slice(1), { id: 'north', x: 120, y: 0 }] }],
    ['an empty label', { ...ok, nodes: [...nodes.slice(1), { id: 'north', x: 1, y: 1, label: '' }] }],
    ['a bad label side', { ...ok, nodes: [...nodes.slice(1), { id: 'north', x: 1, y: 1, labelSide: 'up' }] }],
    ['no edges', { ...ok, edges: [] }],
    ['an unknown node', { ...ok, edges: [['north', 'west']] }],
    ['a loop', { ...ok, edges: [['north', 'north']] }],
    ['a malformed edge', { ...ok, edges: [['north']] }],
    ['an unknown backdrop', { ...ok, backdrop: 'paris' }],
  ])('rejects %s', (_, params) => {
    expect(validateGraphWalk(params as Record<string, unknown>)).toMatch(/^graph-walk: /)
  })
})
