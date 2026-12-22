import { describe, expect, it } from 'vitest'
import { partitionLayout, type LayoutOptions } from './partitionLayout'
import { partitionsOf } from './sequences'

// The picture's drawing area (pictures.tsx: 320 x 220, less a 12-unit margin).
const AREA = { width: 296, height: 196, maxDot: 20 }
const labels: Partial<LayoutOptions> = { labelWidth: (parts) => parts.join('+').length * 7.2, labelHeight: 20 }

function boxes(n: number, options: Partial<LayoutOptions> = {}) {
  const ways = partitionsOf(n)
  const layout = partitionLayout(ways, { ...AREA, ...options })
  const labelHeight = options.labelHeight ?? 0
  return {
    ...layout,
    ways,
    // Each box with its label line on top.
    boxes: layout.diagrams.map((d) => ({ ...d, y: d.y - labelHeight, right: d.x + d.width, bottom: d.y + d.parts.length * layout.dot })),
  }
}

describe('partition picture layout', () => {
  it('draws the 22 partitions of 8 with dots at least half as big again as the old grid', () => {
    // The old layout gave every diagram an (n + 1)-dot square in a 6 x 4 grid: min(296 / (6 × 9), 196 / (4 × 9)) = 5.44.
    const oldDot = Math.min(296 / (6 * 9), 196 / (4 * 9))
    const { dot, diagrams } = boxes(8)
    expect(diagrams).toHaveLength(22)
    expect(dot).toBeGreaterThan(1.5 * oldDot)
  })

  it.each([1, 2, 3, 4, 5, 6, 7, 8])('fits every diagram of %i inside the picture, none overlapping, in the usual order', (n) => {
    const { ways, boxes: placed, dot } = boxes(n, n <= 5 ? labels : {})
    expect(dot).toBeLessThanOrEqual(AREA.maxDot)
    expect(placed.map((d) => d.parts)).toEqual(ways)
    for (const d of placed) {
      expect(d.x).toBeGreaterThanOrEqual(-1e-9)
      expect(d.y).toBeGreaterThanOrEqual(-1e-9)
      expect(d.right).toBeLessThanOrEqual(AREA.width + 1e-9)
      expect(d.bottom).toBeLessThanOrEqual(AREA.height + 1e-9)
      expect(d.width).toBeGreaterThanOrEqual(d.parts[0] * dot)
    }
    placed.forEach((a, i) =>
      placed.slice(i + 1).forEach((b) => {
        const apart = a.right <= b.x + 1e-9 || b.right <= a.x + 1e-9 || a.bottom <= b.y + 1e-9 || b.bottom <= a.y + 1e-9
        expect(apart).toBe(true)
      }),
    )
  })

  it('stops a small n at the biggest dot size', () => {
    expect(boxes(1).dot).toBe(AREA.maxDot)
    expect(boxes(4, labels).dot).toBe(AREA.maxDot)
  })
})
