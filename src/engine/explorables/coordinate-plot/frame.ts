import { LIMIT } from './math'

/** Sizes of the lettering, in SVG units. */
export interface PlotText {
  tick: number
  axis: number
  equation: number
  area: number
}

/** The grid's window and how it is drawn: the origin sits in the middle of a width × height viewBox. */
export interface PlotFrame {
  width: number
  height: number
  /** SVG units per unit of x or y. */
  unit: number
  /** The grid runs from −xMax to xMax across and −yMax to yMax up. */
  xMax: number
  yMax: number
  ticksX: number[]
  ticksY: number[]
  text: PlotText
}

/** Interactive: the square −5 to 5 grid, with paper round it, above the sliders. */
export const INTERACTIVE_FRAME: PlotFrame = {
  width: 400,
  height: 400,
  unit: 36,
  xMax: LIMIT,
  yMax: LIMIT,
  ticksX: [-4, -2, 2, 4],
  ticksY: [-4, -2, 2, 4],
  text: { tick: 13, axis: 15, equation: 16, area: 15 },
}

/**
 * Figure: a wider window, x from −7.5 to 7.5 and y from −5 to 5, so the grid fills the 3:2 frame of a story beat
 * or a tap question edge to edge. The point (x, y) sits at 50 + 20x/3 percent across and 50 − 10y percent down.
 * The lettering is sized for a phone: a 360px screen shows the frame 328px wide, where 21 units is 11.5px (12.5px on a 390px screen).
 */
export const FIGURE_FRAME: PlotFrame = {
  width: 600,
  height: 400,
  unit: 40,
  xMax: 7.5,
  yMax: LIMIT,
  ticksX: [-6, -4, -2, 2, 4, 6],
  ticksY: [-4, -2, 2, 4],
  text: { tick: 21, axis: 22, equation: 22, area: 21 },
}

export const toSvgX = (frame: PlotFrame, x: number) => frame.width / 2 + x * frame.unit
export const toSvgY = (frame: PlotFrame, y: number) => frame.height / 2 - y * frame.unit

/** Where the point (x, y) lands in a figure, in percent of the frame from its top left: a tap hotspot's x and y. */
export function figurePercent(x: number, y: number): { x: number; y: number } {
  return {
    x: (toSvgX(FIGURE_FRAME, x) / FIGURE_FRAME.width) * 100,
    y: (toSvgY(FIGURE_FRAME, y) / FIGURE_FRAME.height) * 100,
  }
}
