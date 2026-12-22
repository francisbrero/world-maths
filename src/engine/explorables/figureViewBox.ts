/** The frame every figure is drawn in (story beats and tap questions): 3 wide by 2 high. */
export const FIGURE_ASPECT = 3 / 2

/**
 * A viewBox with the frame's 3:2 shape that holds the box (x, y, width, height),
 * centred, so a figure fills its frame exactly: no letterboxing, and a tap
 * question's hotspots (percentages of the frame) land on the same spot every time.
 */
export function figureViewBox(x: number, y: number, width: number, height: number): string {
  const w = Math.max(width, height * FIGURE_ASPECT)
  const h = w / FIGURE_ASPECT
  const round = (n: number) => Math.round(n * 100) / 100
  return `${round(x - (w - width) / 2)} ${round(y - (h - height) / 2)} ${round(w)} ${round(h)}`
}
