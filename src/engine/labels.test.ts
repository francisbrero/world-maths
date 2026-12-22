import { describe, expect, it } from 'vitest'
import { coveredBy, fitRegions, labelBox, layoutMap, placeLabels, type Box, type PinLabel, type Region } from './labels'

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

  it('puts a label above or below, over its dot, when the centred and diagonal spots are blocked', () => {
    // A at the left edge: left, centred and left-diagonal spots fall off the map;
    // B's dot blocks the right, C's and D's dots the right diagonals.
    const pins = [
      { x: 20, y: 100, w: 60, h: 14 },
      { x: 50, y: 100, w: 1, h: 1 },
      { x: 85, y: 92, w: 1, h: 1 },
      { x: 85, y: 108, w: 1, h: 1 },
    ]
    const boxes = place(pins)
    expect(collisions(pins, boxes)).toEqual([])
    expect(boxes[0].x).toBeGreaterThanOrEqual(0)
    expect(boxes[0].x).toBeLessThanOrEqual(20 - DOT / 2)
    expect(boxes[0].x + boxes[0].w).toBeGreaterThan(20 + DOT / 2)
    expect(boxes[0].y + boxes[0].h <= 100 - DOT / 2 || boxes[0].y >= 100 + DOT / 2).toBe(true)
  })

  it('slides a label above its dot along, so it stays nearer its own dot than its neighbours in a tight row', () => {
    // B, A and C in a row: A's label centred above or below A would be as near
    // B's dot as A's, flush with either edge of A's dot as near B's or C's.
    const pins = [
      { x: 100, y: 100, w: 50, h: 14 },
      { x: 70, y: 100, w: 1, h: 1 },
      { x: 140, y: 100, w: 1, h: 1 },
    ]
    const offsets = placeLabels(pins, 400, 200, DOT)
    const box = labelBox(pins[0], offsets[0])
    const gap = (x: number, y: number) => Math.hypot(Math.max(box.x - x, 0, x - box.x - box.w), Math.max(box.y - y, 0, y - box.y - box.h))
    expect(gap(70, 100)).toBeGreaterThanOrEqual(gap(100, 100) + 2)
    expect(gap(140, 100)).toBeGreaterThanOrEqual(gap(100, 100) + 2)
  })

  it('moves two labels together when neither can move alone', () => {
    // Era 4 on a 390px phone: London, Göttingen and Halle in a row. Göttingen's
    // name only reads as its own above its dot, slid left, and that needs
    // London's name to move left first.
    const pins = [
      { x: 160, y: 77, w: 145, h: 14 },
      { x: 99, y: 98, w: 57, h: 14 },
      { x: 304, y: 70, w: 36, h: 14 },
      { x: 68, y: 117, w: 29, h: 14 },
      { x: 53, y: 97, w: 44, h: 14 },
      { x: 124, y: 99, w: 29, h: 14 },
    ]
    const dot = 21
    const offsets = placeLabels(pins, 358, 186, dot)
    const gap = (b: Box, x: number, y: number) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h))
    const misread = pins.flatMap((pin, i) => {
      const box = labelBox(pin, offsets[i])
      const own = gap(box, pin.x, pin.y)
      return pins.flatMap((other, j) => (j !== i && gap(box, other.x, other.y) < own + 0.5 ? [`${i} / ${j}`] : []))
    })
    expect(misread).toEqual([])
    const boxes = pins.map((pin, i) => labelBox(pin, offsets[i]))
    const clashes = boxes.flatMap((a, i) => [
      ...boxes.flatMap((b, j) => (j > i && intersects(a, b) ? [`label ${i} / label ${j}`] : [])),
      ...pins.flatMap((p, j) => (j !== i && intersects(a, { x: p.x - dot / 2, y: p.y - dot / 2, w: dot, h: dot }) ? [`label ${i} / dot ${j}`] : [])),
    ])
    expect(clashes).toEqual([])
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

/** A region name 60 wide and 12 tall, centred on (x, y) like a text with textAnchor middle. */
const region = (x: number, y: number, w = 60): Region => ({ x, y, box: { x: x - w / 2, y: y - 10, w, h: 12 } })

/** Where each region name ends up, or null when hidden. */
const fitted = (regions: Region[], shifts: ReturnType<typeof fitRegions>) =>
  regions.map(({ box }, i) => {
    const shift = shifts[i]
    return shift && { ...box, x: box.x + shift.dx, y: box.y + shift.dy }
  })

describe('fitRegions', () => {
  it('leaves a name that sits inside the map where it is', () => {
    expect(fitRegions([region(200, 100)], 400, 200, 4)).toEqual([{ dx: 0, dy: 0 }])
  })

  it.each([
    ['right', region(390, 100)],
    ['left', region(5, 100)],
    ['top', region(200, 3)],
    ['bottom', region(200, 199)],
  ])('moves a name cut by the %s edge inside it, by the pad', (_edge, name) => {
    const [box] = fitted([name], fitRegions([name], 400, 200, 4))
    expect(box).not.toBeNull()
    expect(box!.x).toBeGreaterThanOrEqual(4)
    expect(box!.x + box!.w).toBeLessThanOrEqual(396)
    expect(box!.y).toBeGreaterThanOrEqual(4)
    expect(box!.y + box!.h).toBeLessThanOrEqual(196)
  })

  it('hides a name whose place is off the map, even when part of it would show', () => {
    expect(fitRegions([region(410, 100), region(200, -2), region(-1, 50)], 400, 200, 4)).toEqual([null, null, null])
  })

  it('hides a name too wide for the map', () => {
    expect(fitRegions([region(200, 100, 395)], 400, 200, 4)).toEqual([null])
  })

  it('hides a name that would overlap one listed before it, once moved inside', () => {
    // The second name is cut by the right edge; moved in, it lands on the first.
    const shifts = fitRegions([region(360, 100), region(395, 104)], 400, 200, 4)
    expect(shifts[0]).toEqual({ dx: 0, dy: 0 })
    expect(shifts[1]).toBeNull()
  })
})

describe('layoutMap', () => {
  it('hides a region name a pin or its label comes close to, and keeps the others', () => {
    // Map units at 2 CSS px each. A pin's dot sits 4 units under "near".
    const near = region(100, 50)
    const far = region(300, 150)
    const pins = [{ x: 200, y: 112, w: 40, h: 14 }]
    const { regions } = layoutMap(pins, [near, far], 400, 200, 2, DOT)
    expect(regions).toEqual([null, { dx: 0, dy: 0 }])
  })

  it("moves a region name to the first of its other places that is clear, and hides it when none is", () => {
    // A pin's dot sits on the first place and on the second; the third is clear.
    const pins = [
      { x: 100, y: 50, w: 0, h: 0 },
      { x: 200, y: 50, w: 0, h: 0 },
    ]
    const name = { ...region(100, 52), others: [{ x: 200, y: 52 }, { x: 300, y: 152 }, { x: 300, y: 100 }] }
    expect(layoutMap(pins, [name], 400, 200, 1, DOT).regions).toEqual([{ dx: 200, dy: 100 }])
    const crowded = { ...region(100, 52), others: [{ x: 200, y: 52 }] }
    expect(layoutMap(pins, [crowded], 400, 200, 1, DOT).regions).toEqual([null])
  })

  it('keeps region names the same CSS pixels clear of pins whatever the scale', () => {
    // A name drawn at a fixed CSS size: 12 CSS px tall at 1 px per map unit, 24 at 2.
    // A dot 3 CSS px under it hides it; 6 CSS px under it leaves it.
    for (const scale of [1, 2]) {
      const name = region(100, 50)
      const bottom = (50 + 2) * scale
      const pinAt = (gap: number) => [{ x: 100 * scale, y: bottom + gap + DOT / 2, w: 0, h: 0 }]
      expect(layoutMap(pinAt(3), [name], 400, 200, scale, DOT).regions, `${scale} px per unit`).toEqual([null])
      expect(layoutMap(pinAt(6), [name], 400, 200, scale, DOT).regions, `${scale} px per unit`).toEqual([{ dx: 0, dy: 0 }])
    }
  })

  it('keeps region names the same CSS pixels from the edge whatever the scale', () => {
    // 6 CSS px of room: 6 map units at 1 px per unit, 12 at half a pixel.
    const [atOne] = layoutMap([], [region(395, 100)], 400, 200, 1, DOT).regions
    const [atHalf] = layoutMap([], [region(395, 100)], 400, 200, 0.5, DOT).regions
    expect(395 + 30 + atOne!.dx).toBe(394)
    expect(395 + 30 + atHalf!.dx).toBe(388)
  })
})
