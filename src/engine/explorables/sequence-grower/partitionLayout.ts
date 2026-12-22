// Where each dot diagram of a partition picture goes.

export interface PlacedDiagram {
  parts: number[]
  /** Top left of the diagram's dots; they sit in cells `dot` wide from there. */
  x: number
  y: number
  /** The box's width: the largest part's dots, or the label when that is wider. */
  width: number
  /** Where its label's baseline goes: on a line over the shelf, so it sits just above its diagram's top row. */
  labelY: number
}

export interface PartitionLayout {
  /** The distance between dot centres. */
  dot: number
  diagrams: PlacedDiagram[]
}

export interface LayoutOptions {
  width: number
  height: number
  /** The biggest the dots may get, so a single dot doesn't fill the picture. */
  maxDot: number
  /** Each diagram's label width (fixed, whatever the dot size), or none for no labels. */
  labelWidth?: (parts: number[]) => number
  /** The height a line of labels takes under a shelf. */
  labelHeight?: number
}

interface Shelves {
  /** Index of the first diagram of each shelf. */
  starts: number[]
  height: number
}

/**
 * Shelves of diagrams in the given order, each diagram as wide as its largest part and as tall
 * as its number of parts, a dot apart. Of all the ways to break the list into shelves no wider
 * than `width`, the one with the least total height, or null when no break fits.
 */
function shelves(ways: number[][], dot: number, options: LayoutOptions): Shelves | null {
  const { width, labelWidth, labelHeight = 0 } = options
  const itemW = ways.map((parts) => Math.max(parts[0] * dot, labelWidth?.(parts) ?? 0))
  const best: number[] = [0]
  const from: number[] = [0]
  for (let end = 1; end <= ways.length; end++) {
    best[end] = Infinity
    let w = -dot
    let h = 0
    for (let start = end - 1; start >= 0; start--) {
      w += itemW[start] + dot
      if (w > width) break
      h = Math.max(h, ways[start].length * dot + labelHeight)
      const total = best[start] + h + (start > 0 ? dot : 0)
      if (total < best[end]) {
        best[end] = total
        from[end] = start
      }
    }
  }
  if (best[ways.length] > options.height) return null
  const starts: number[] = []
  for (let end = ways.length; end > 0; end = from[end]) starts.unshift(from[end])
  return { starts, height: best[ways.length] }
}

/**
 * Lays out one dot diagram per partition, in order, as big as the box allows: the biggest
 * dot size at which the diagrams fit in shelves, each shelf centred, the shelves centred.
 */
export function partitionLayout(ways: number[][], options: LayoutOptions): PartitionLayout {
  let lo = 0
  let hi = options.maxDot
  if (!shelves(ways, hi, options)) {
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2
      if (shelves(ways, mid, options)) lo = mid
      else hi = mid
    }
    hi = lo
  }
  const dot = hi
  const found = shelves(ways, dot, options) ?? { starts: [0], height: 0 }
  const { width, height, labelWidth, labelHeight = 0 } = options
  const diagrams: PlacedDiagram[] = []
  let top = (height - found.height) / 2
  found.starts.forEach((start, s) => {
    const end = found.starts[s + 1] ?? ways.length
    const row = ways.slice(start, end)
    const widths = row.map((parts) => Math.max(parts[0] * dot, labelWidth?.(parts) ?? 0))
    const rowW = widths.reduce((a, b) => a + b, 0) + (row.length - 1) * dot
    const rowH = Math.max(...row.map((parts) => parts.length)) * dot
    let x = (width - rowW) / 2
    row.forEach((parts, i) => {
      diagrams.push({ parts, x, y: top + labelHeight, width: widths[i], labelY: top + labelHeight * 0.6 })
      x += widths[i] + dot
    })
    top += rowH + labelHeight + dot
  })
  return { dot, diagrams }
}
