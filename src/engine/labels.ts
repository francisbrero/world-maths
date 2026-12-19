// Places each pin's label beside its dot so labels don't cover one another or
// other pins' dots, and stay inside the map. All sizes are in CSS pixels.

/** A rectangle; x and y are its top-left corner. */
export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** A pin: the centre of its dot, and the size of its label. */
export interface PinLabel {
  x: number
  y: number
  w: number
  h: number
}

/** Where a label goes: its top-left corner, measured from its dot's centre. */
export interface Offset {
  dx: number
  dy: number
}

/** Space between a dot's edge and its label. */
const GAP = 4
/** Space kept between two labels. */
const LABEL_PAD = 2
/** Room kept between a region name and the edge of the map, in CSS pixels: clear of the frame's rounded corners. */
const REGION_PAD = 6
/** Room a region name needs around it, clear of every dot and pin name, in CSS pixels (names are drawn at a fixed CSS size). */
const REGION_CLEAR = 4
/** Weight of covering a label, a dot or the map edge, per pixel, against covering a soft box. */
const HARD = 1000
/** Cost of a label that sits nearer another pin's dot than its own, so it reads as that pin's. */
const MISLEADING = 400
/** How much nearer its own dot than any other a label must be, so a near tie counts as misleading too. */
const CLEAR = 2

/**
 * Candidate spots around a dot of radius r, in order of preference: right,
 * left, above, below, the diagonals, then above and below with the label
 * flush with the dot's left or right edge.
 */
function candidates({ w, h }: PinLabel, r: number): Offset[] {
  const d = r * Math.SQRT1_2
  const edge = r - GAP
  return [
    { dx: r, dy: -h / 2 },
    { dx: -r - w, dy: -h / 2 },
    { dx: -w / 2, dy: -r - h },
    { dx: -w / 2, dy: r },
    { dx: d, dy: -d - h },
    { dx: d, dy: d },
    { dx: -d - w, dy: -d - h },
    { dx: -d - w, dy: d },
    { dx: -edge, dy: -r - h },
    { dx: -edge, dy: r },
    { dx: edge - w, dy: -r - h },
    { dx: edge - w, dy: r },
  ]
}

/** Distance from a point to the nearest edge of a box; 0 inside it. */
const distance = (b: Box, x: number, y: number) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h))

/** Area shared by two boxes. */
export function overlap(a: Box, b: Box): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
  return w > 0 && h > 0 ? w * h : 0
}

const grow = (b: Box, by: number): Box => ({ x: b.x - by, y: b.y - by, w: b.w + 2 * by, h: b.h + 2 * by })

/** The box a label covers when placed at an offset from its pin. */
export const labelBox = (pin: PinLabel, { dx, dy }: Offset): Box => ({ x: pin.x + dx, y: pin.y + dy, w: pin.w, h: pin.h })

/** A name printed on the map: its box when drawn at its anchor point (x, y). */
export interface Region {
  box: Box
  x: number
  y: number
}

/**
 * Where each region name goes on a `width` by `height` map: the least shift
 * that keeps its box `pad` inside every edge, or null to hide it when its
 * anchor is off the map, it is too big to fit, or it would overlap a name
 * listed before it. So no name is ever cut by the edge of the map.
 */
export function fitRegions(regions: readonly Region[], width: number, height: number, pad: number): (Offset | null)[] {
  const shown: Box[] = []
  return regions.map(({ box, x, y }) => {
    if (x < 0 || x > width || y < 0 || y > height) return null
    if (box.w > width - 2 * pad || box.h > height - 2 * pad) return null
    const dx = Math.min(Math.max(box.x, pad), width - pad - box.w) - box.x
    const dy = Math.min(Math.max(box.y, pad), height - pad - box.h) - box.y
    const fitted = { ...box, x: box.x + dx, y: box.y + dy }
    if (shown.some((other) => overlap(grow(fitted, LABEL_PAD), other) > 0)) return null
    shown.push(fitted)
    return { dx, dy }
  })
}

/** For each box, whether a pin's dot (diameter `dot`) or its placed label covers it. */
export function coveredBy(boxes: readonly Box[], pins: readonly PinLabel[], offsets: readonly Offset[], dot: number): boolean[] {
  const covers = pins.flatMap((pin, i) => [labelBox(pin, offsets[i]), { x: pin.x - dot / 2, y: pin.y - dot / 2, w: dot, h: dot }])
  return boxes.map((box) => covers.some((cover) => overlap(box, cover) > 0))
}

/**
 * Picks a spot for every label, beside its dot (diameter `dot`), so that no
 * label covers another label, another pin's dot or the edge of the map
 * (`width` by `height`) when there is room, and labels cover the `soft` boxes
 * (e.g. region names printed on the map) as little as they can.
 */
export function placeLabels(pins: readonly PinLabel[], width: number, height: number, dot: number, soft: readonly Box[] = []): Offset[] {
  const r = dot / 2 + GAP
  const spots = pins.map((pin) => candidates(pin, r))
  const dots = pins.map(({ x, y }) => ({ x: x - dot / 2, y: y - dot / 2, w: dot, h: dot }))
  const map: Box = { x: 0, y: 0, w: width, h: height }
  let choice: number[] = []

  const cost = (i: number, c: number): number => {
    const box = labelBox(pins[i], spots[i][c])
    const own = distance(box, pins[i].x, pins[i].y)
    let hard = box.w * box.h - overlap(box, map)
    let misleading = 0
    pins.forEach((pin, j) => {
      if (j === i) return
      hard += overlap(grow(box, LABEL_PAD), labelBox(pin, spots[j][choice[j]])) + overlap(box, dots[j])
      if (distance(box, pin.x, pin.y) < own + CLEAR) misleading++
    })
    const covered = soft.reduce((sum, b) => sum + overlap(box, b), 0)
    return HARD * hard + MISLEADING * misleading + covered + c
  }

  // Put every label on the same side, then move one label at a time to its
  // cheapest spot until nothing moves. Do that from each side and keep the
  // cheapest result: one start can get stuck where another doesn't.
  let best: number[] = []
  let bestTotal = Infinity
  for (let start = 0; start < spots[0]?.length; start++) {
    choice = pins.map(() => start)
    for (let pass = 0; pass < 20; pass++) {
      let moved = false
      pins.forEach((_, i) => {
        let pick = choice[i]
        let pickCost = cost(i, pick)
        spots[i].forEach((_, c) => {
          const value = cost(i, c)
          if (value < pickCost) {
            pick = c
            pickCost = value
          }
        })
        if (pick !== choice[i]) {
          choice[i] = pick
          moved = true
        }
      })
      if (!moved) break
    }
    const total = pins.reduce((sum, _, i) => sum + cost(i, choice[i]), 0)
    if (total < bestTotal) {
      best = choice
      bestTotal = total
    }
  }
  return best.map((c, i) => spots[i][c])
}

/**
 * Lays out a map drawn `scale` CSS pixels per map unit, `width` by `height`
 * map units: places each pin's label (pins in CSS pixels) beside its dot of
 * diameter `dot`, and each region name (in map units) inside the edges; a
 * region name too close to a dot or a pin's label is hidden.
 */
export function layoutMap(
  pins: readonly PinLabel[],
  regions: readonly Region[],
  width: number,
  height: number,
  scale: number,
  dot: number,
): { offsets: Offset[]; regions: (Offset | null)[] } {
  const shifts = fitRegions(regions, width, height, REGION_PAD / scale)
  const shown = regions.flatMap(({ box }, i) => {
    const shift = shifts[i]
    return shift ? [{ i, box: { x: (box.x + shift.dx) * scale, y: (box.y + shift.dy) * scale, w: box.w * scale, h: box.h * scale } }] : []
  })
  const boxes = shown.map(({ box }) => box)
  const offsets = placeLabels(pins, width * scale, height * scale, dot, boxes)
  const covered = coveredBy(
    boxes.map((box) => grow(box, REGION_CLEAR)),
    pins,
    offsets,
    dot,
  )
  shown.forEach(({ i }, k) => {
    if (covered[k]) shifts[i] = null
  })
  return { offsets, regions: shifts }
}
