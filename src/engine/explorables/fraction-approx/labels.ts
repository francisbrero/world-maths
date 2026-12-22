// Where the chart's fraction labels go, so none is cut off by the edge of the drawing.

/**
 * About how wide a label is, in SVG units: the chart's Fraunces digits run about 0.55 em
 * at these sizes and a slash less, so 0.62 em a character errs wide.
 */
export const labelWidth = (text: string, fontSize: number) => text.length * fontSize * 0.62

export interface LabelBox {
  x: number
  y: number
  width: number
}

/** The centre x of a label this wide, moved in just enough to sit between lo and hi. */
export function fitLabel(x: number, width: number, lo: number, hi: number): number {
  if (hi - lo <= width) return (lo + hi) / 2
  return Math.min(hi - width / 2, Math.max(lo + width / 2, x))
}

/** Two labels (centre x, baseline y) overlap when they share both some width and some height. */
export function overlaps(a: LabelBox, b: LabelBox, lineHeight: number, gap = 4): boolean {
  return Math.abs(a.x - b.x) < (a.width + b.width) / 2 + gap && Math.abs(a.y - b.y) < lineHeight
}
