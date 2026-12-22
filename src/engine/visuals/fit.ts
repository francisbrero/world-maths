// Lettering laid out inside a drawn box. SVG text doesn't wrap or shrink to
// fit, so the type is set as large as the longest line and the number of
// lines allow. Line widths come from the browser when it has measured them
// (`measure`), and otherwise from an estimate made from their characters.

import { SCRIPT_SCALE, scriptRuns } from './scripts'

/** A rectangle in the drawing's units. */
export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** One line of lettering: its baseline and its size. */
export interface Row {
  text: string
  x: number
  y: number
  size: number
  role: 'title' | 'line'
}

// Advance widths in em, a little over Fraunces' at display sizes, so an
// estimate errs on the side of fitting.
const NARROW = new Set(" iljtfr.,;:!'|()[]")

function charWidth(ch: string): number {
  if (ch === ' ') return 0.27
  if (NARROW.has(ch)) return 0.36
  if (ch === 'm' || ch === 'w') return 0.84
  if (ch === 'M' || ch === 'W') return 0.98
  if (/[A-Z]/.test(ch)) return 0.72
  if (/[a-z]/.test(ch)) return 0.55
  if (/[0-9]/.test(ch)) return 0.6
  return 0.66
}

/** The estimated width of a line of text, in em, with superscripts and subscripts set small (scripts.ts). */
export function textWidth(text: string): number {
  let width = 0
  for (const run of scriptRuns(text)) {
    const scale = run.shift === 'base' ? 1 : SCRIPT_SCALE
    for (const ch of run.text) width += charWidth(ch) * scale
  }
  return width
}

/** A line's width in em as the browser draws it, or undefined where it hasn't been measured. */
export type Measure = (text: string) => number | undefined

/** Bold titles run a little wider than the estimate. */
const TITLE_WIDTH = 1.06

export interface LetterOptions {
  /** The largest type size, in the drawing's units. */
  maxSize: number
  /** The title's size, in times the lines' size. */
  titleScale?: number
  /** Baseline to baseline, in em. */
  lineHeight?: number
  align?: 'start' | 'middle'
  valign?: 'top' | 'middle'
  /** Widths measured in the browser; an unmeasured line falls back to the estimate. */
  measure?: Measure
}

/**
 * Sets a title and lines inside a box: one size for all the lines, as large
 * as fits the box's width and height, and the title up to `titleScale` times
 * larger, smaller only when it is too wide by itself.
 */
export function letter(
  { title, lines }: { title?: string; lines: readonly string[] },
  box: Box,
  { maxSize, titleScale = 1.25, lineHeight = 1.4, align = 'middle', valign = 'middle', measure }: LetterOptions,
): { rows: Row[]; size: number } {
  const lineWidth = (text: string) => measure?.(text) ?? textWidth(text)
  const titleWidth = (text: string) => measure?.(text) ?? textWidth(text) * TITLE_WIDTH
  const widest = Math.max(...lines.map(lineWidth), 1)
  // Heights in em of the lines' size: the title's line at its largest, a gap under it, then the lines.
  const size = Math.min(maxSize, box.w / widest, box.h / ((title ? titleScale * lineHeight + 0.3 : 0) + lines.length * lineHeight))
  const titleSize = title ? Math.min(size * titleScale, box.w / titleWidth(title)) : 0
  const titleHeight = title ? titleSize * lineHeight + 0.3 * size : 0
  const height = titleHeight + lines.length * lineHeight * size
  const x = align === 'middle' ? box.x + box.w / 2 : box.x
  const top = valign === 'middle' ? box.y + (box.h - height) / 2 : box.y
  // A baseline sits about 0.75 em below the top of its line's box, with the
  // line's leading split above and below.
  const baseline = (lineSize: number) => lineSize * ((lineHeight - 1) / 2 + 0.78)
  const rows: Row[] = []
  let y = top
  if (title) {
    rows.push({ text: title, x, y: y + baseline(titleSize), size: titleSize, role: 'title' })
    y += titleHeight
  }
  for (const line of lines) {
    rows.push({ text: line, x, y: y + baseline(size), size, role: 'line' })
    y += lineHeight * size
  }
  return { rows, size }
}
