import { describe, expect, it } from 'vitest'
import { coveredBy, labelBox, placeLabels, type Box, type PinLabel } from './labels'

const DOT = 12

/** Whether two boxes share any area; written apart from labels.ts's own overlap, so a bug there can't hide here. */
const intersects = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

/** Every pair of labels, and every label with another pin's dot, that overlap. */
function collisions(pins: PinLabel[], boxes: Box[]): string[] {
  const found: string[] = []
  boxes.forEach((a, i) => {
    boxes.forEach((b, j) => {
      if (j > i && intersects(a, b)) found.push(`label ${i} / label ${j}`)
    })
    pins.forEach((p, j) => {
      if (j !== i && intersects(a, { x: p.x - DOT / 2, y: p.y - DOT / 2, w: DOT, h: DOT })) found.push(`label ${i} / dot ${j}`)
    })
  })
  return found
}

const place = (pins: PinLabel[], width = 400, height = 200, soft: Box[] = []) => {
  const offsets = placeLabels(pins, width, height, DOT, soft)
  return pins.map((pin, i) => labelBox(pin, offsets[i]))
}

describe('placeLabels', () => {
  it('puts a lone label on the right of its dot, centred on it', () => {
    const [box] = place([{ x: 100, y: 100, w: 50, h: 14 }])
    expect(box.x).toBeGreaterThan(100 + DOT / 2)
    expect(box.y + box.h / 2).toBe(100)
  })

  it('moves a label inside the map when the right side has no room', () => {
    const [box] = place([{ x: 380, y: 100, w: 50, h: 14 }])
    expect(box.x + box.w).toBeLessThanOrEqual(380 - DOT / 2)
  })

  it('keeps labels of pins side by side off each other and off the dots', () => {
    const pins = [
      { x: 150, y: 100, w: 70, h: 14 },
      { x: 165, y: 100, w: 40, h: 14 },
    ]
    expect(collisions(pins, place(pins))).toEqual([])
  })

  it('keeps every label clear in a crowded cluster', () => {
    const pins = [
      { x: 100, y: 60, w: 64, h: 14 },
      { x: 115, y: 80, w: 70, h: 14 },
      { x: 130, y: 62, w: 52, h: 14 },
      { x: 110, y: 100, w: 48, h: 14 },
      { x: 150, y: 90, w: 80, h: 14 },
      { x: 240, y: 75, w: 140, h: 14 },
    ]
    const boxes = place(pins, 324, 169)
    expect(collisions(pins, boxes)).toEqual([])
    for (const b of boxes) {
      expect(b.x).toBeGreaterThanOrEqual(0)
      expect(b.x + b.w).toBeLessThanOrEqual(324)
    }
  })

  it("doesn't put a label nearer another pin's dot than its own", () => {
    // On the right, A's label would end 2px from B's dot, so it reads as B's.
    const [a] = place([
      { x: 200, y: 100, w: 60, h: 14 },
      { x: 278, y: 100, w: 30, h: 14 },
    ])
    expect(a.x + a.w).toBeLessThan(200)
  })

  it('avoids a soft box when there is another free spot', () => {
    const soft = [{ x: 110, y: 90, w: 60, h: 20 }]
    const [box] = place([{ x: 100, y: 100, w: 50, h: 14 }], 400, 200, soft)
    expect(intersects(box, soft[0])).toBe(false)
  })
})

describe('coveredBy', () => {
  it('flags the boxes a placed label or a dot covers', () => {
    const pins = [{ x: 100, y: 100, w: 50, h: 14 }]
    const offsets = placeLabels(pins, 400, 200, DOT)
    const underLabel = { ...labelBox(pins[0], offsets[0]), w: 5 }
    const underDot = { x: 98, y: 98, w: 4, h: 4 }
    const clear = { x: 300, y: 20, w: 40, h: 10 }
    expect(coveredBy([underLabel, underDot, clear], pins, offsets, DOT)).toEqual([true, true, false])
  })
})
