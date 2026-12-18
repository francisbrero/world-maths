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
/** Weight of covering a label, a dot or the map edge, per pixel, against covering a soft box. */
const HARD = 1000
/** Cost of a label that sits nearer another pin's dot than its own, so it reads as that pin's. */
const MISLEADING = 400

/** Candidate spots around a dot of radius r, in order of preference: right, left, above, below, then the diagonals. */
function candidates({ w, h }: PinLabel, r: number): Offset[] {
  const d = r * Math.SQRT1_2
  return [
    { dx: r, dy: -h / 2 },
    { dx: -r - w, dy: -h / 2 },
    { dx: -w / 2, dy: -r - h },
    { dx: -w / 2, dy: r },
    { dx: d, dy: -d - h },
    { dx: d, dy: d },
    { dx: -d - w, dy: -d - h },
    { dx: -d - w, dy: d },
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
      if (distance(box, pin.x, pin.y) < own) misleading++
    })
    const covered = soft.reduce((sum, b) => sum + overlap(box, b), 0)
    return HARD * hard + MISLEADING * misleading + covered + c
  }

  // Put every label on the same side, then move one label at a time to its
  // cheapest spot until nothing moves. Do that from each side and keep the
  // cheapest result: one start can get stuck where another doesn't.
  let best: number[] = []
  let bestTotal = Infinity
  for (let start = 0; start < 8; start++) {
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
