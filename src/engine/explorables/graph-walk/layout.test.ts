import { describe, expect, it } from 'vitest'
import type { GraphEdge, GraphNode } from './graph'
import {
  FIGURE_LABEL_GAP,
  HEIGHT,
  KONIGSBERG_NODES,
  TAP_RING,
  edgeShapes,
  labelPlace,
  placeLabels,
  point,
  type LabelPlace,
  type LabelSide,
} from './layout'

const nodes: GraphNode[] = [
  { id: 'north', ...KONIGSBERG_NODES.north, label: 'North bank' },
  { id: 'island', ...KONIGSBERG_NODES.island, label: 'Kneiphof' },
  { id: 'east', ...KONIGSBERG_NODES.east, label: 'Lomse' },
  { id: 'south', ...KONIGSBERG_NODES.south, label: 'South bank' },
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

/** Distance from a point to the nearest part of a label's box. */
const reach = (p: { x: number; y: number }, { box }: LabelPlace) =>
  Math.hypot(Math.max(box.left - p.x, 0, p.x - box.right), Math.max(box.top - p.y, 0, p.y - box.bottom))

/** Whether a polyline passes through a box, checked finely. */
function crosses(points: { x: number; y: number }[], { box }: LabelPlace): boolean {
  for (let i = 1; i < points.length; i++) {
    for (let t = 0; t <= 1; t += 0.01) {
      const x = points[i - 1].x + (points[i].x - points[i - 1].x) * t
      const y = points[i - 1].y + (points[i].y - points[i - 1].y) * t
      if (x > box.left && x < box.right && y > box.top && y < box.bottom) return true
    }
  }
  return false
}

describe('graph-walk labels', () => {
  it('reaches past a 44px tap ring on a phone', () => {
    // 22px from the centre at a 340px-wide figure; a 390px phone shows it 358px wide.
    expect((TAP_RING / 100) * 340).toBeGreaterThanOrEqual(22)
    expect((TAP_RING / 100) * 358).toBeGreaterThanOrEqual(22)
    expect(FIGURE_LABEL_GAP).toBeGreaterThan(TAP_RING)
  })

  it.each(['above', 'below', 'left', 'right'] as LabelSide[])('keeps a name %s its dot the given gap away', (side) => {
    const at = { x: 50, y: 30 }
    const place = labelPlace(side, at, 'South bank', FIGURE_LABEL_GAP)
    expect(place.side).toBe(side)
    expect(reach(at, place)).toBeCloseTo(FIGURE_LABEL_GAP, 6)
  })

  it('places every figure name clear of every ring, off the lines and inside the drawing', () => {
    const shapes = edgeShapes(nodes, bridges)
    const places = placeLabels(nodes, shapes, 'figure')
    expect(places.size).toBe(4)
    for (const [id, place] of places) {
      for (const node of nodes) expect(reach(point(node), place), `${id} by ${node.id}`).toBeGreaterThan(TAP_RING)
      for (const shape of shapes) expect(crosses(shape.points, place), `${id} on a line`).toBe(false)
      expect(place.box.left).toBeGreaterThanOrEqual(0)
      expect(place.box.right).toBeLessThanOrEqual(100)
      expect(place.box.top).toBeGreaterThanOrEqual(0)
      expect(place.box.bottom).toBeLessThanOrEqual(HEIGHT)
    }
    // No room above the north bank or below the south bank, and the bridges fill the other side: both go right.
    expect(places.get('north')?.side).toBe('right')
    expect(places.get('south')?.side).toBe('right')
  })

  it('when every side meets a line, still keeps the name off the other rings', () => {
    // Lines left, right and down from a node near the top, which has no room above it.
    const star: GraphNode[] = [
      { id: 'hub', x: 50, y: 12, label: 'Hub' },
      // Close enough below that a name under the hub would sit in this dot's ring.
      { id: 'down', x: 50, y: 38 },
      { id: 'left', x: 20, y: 12 },
      { id: 'right', x: 80, y: 12 },
    ]
    const lines: GraphEdge[] = [
      ['hub', 'down'],
      ['hub', 'left'],
      ['hub', 'right'],
    ]
    const place = placeLabels(star, edgeShapes(star, lines), 'figure').get('hub') as LabelPlace
    for (const node of star) expect(reach(point(node), place), node.id).toBeGreaterThan(TAP_RING)
  })

  it('keeps a labelSide the content sets, at the figure gap', () => {
    const set = nodes.map((node) => (node.id === 'island' ? { ...node, labelSide: 'left' as const } : node))
    const place = placeLabels(set, edgeShapes(set, bridges), 'figure').get('island')
    expect(place?.side).toBe('left')
    expect(reach(point(set[1]), place as LabelPlace)).toBeCloseTo(FIGURE_LABEL_GAP, 6)
  })

  it('keeps names close in the interactive drawing, which has no rings', () => {
    const places = placeLabels(nodes, edgeShapes(nodes, bridges), 'interactive')
    expect(places.get('north')?.side).toBe('above')
    expect(places.get('south')?.side).toBe('below')
    expect(reach(point(nodes[0]), places.get('north') as LabelPlace)).toBeLessThan(TAP_RING)
  })

  it('skips nodes with no name', () => {
    const unnamed = nodes.map(({ id, x, y }) => ({ id, x, y }))
    expect(placeLabels(unnamed, edgeShapes(unnamed, bridges), 'figure').size).toBe(0)
  })
})
