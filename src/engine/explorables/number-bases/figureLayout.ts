// The figure's grid: where each system's row and each place's column sit, so a tap question can
// put a hotspot on any numeral (docs/game-cards.md, Widget notes: number-bases).
import { digitsIn, egyptianCounts, toRoman, type NumberSystem } from './maths'

/** The figure is drawn on a 600 x 400 grid, the 3:2 frame's shape, so it fills the frame exactly. */
export const FIGURE_W = 600
export const FIGURE_H = 400
/** Rows share the height between these. */
const TOP = 20
const BOTTOM = 380
/** System names start here; numerals sit in columns right-aligned to RIGHT, no further left than LEFT. */
export const NAME_X = 24
const LEFT = 184
const RIGHT = 576
/** A column is 96 wide (16% of the frame): 57px on a 358px phone frame, room for a 44px tap target. */
const COLUMN = 96

/** One numeral of a row: a base-60 digit, a group of one Egyptian sign, a Roman place, a digit or a bit. */
export type Place =
  | { kind: 'babylonian'; digit: number; power: number }
  | { kind: 'egyptian'; count: number; power: number }
  | { kind: 'text'; text: string }
  /** A power of ten that Egyptian or Roman numerals write nothing for: its column stays empty. */
  | { kind: 'empty' }

export interface PlacedNumeral {
  place: Place
  /** Centre of its column. */
  x: number
}

export interface FigureRow {
  system: NumberSystem
  top: number
  height: number
  /** The row's middle, where its numerals are centred. */
  y: number
  /** Column width in this row. */
  column: number
  /** Most significant first; the last is the ones place. */
  numerals: PlacedNumeral[]
}

/**
 * The numerals a system writes n with, most significant first: one per base-60 place, bit, or
 * power of ten. Egyptian and Roman numerals get a column per power of ten, like the digits, so
 * each sits over the digit it stands for; a power they write nothing for is an empty column.
 */
export function places(system: NumberSystem, n: number): Place[] {
  switch (system) {
    case 'babylonian': {
      const digits = digitsIn(n, 60)
      return digits.map((digit, i) => ({ kind: 'babylonian', digit, power: digits.length - 1 - i }))
    }
    case 'egyptian':
      return digitsIn(n, 10).map((_, i, all) => {
        const power = all.length - 1 - i
        const count = egyptianCounts(n)[power]
        return count ? { kind: 'egyptian', count, power } : { kind: 'empty' }
      })
    case 'roman':
      if (!toRoman(n)) return [{ kind: 'text', text: '—' }]
      return digitsIn(n, 10).map((d, i, all) => (d ? { kind: 'text', text: toRoman(d * 10 ** (all.length - 1 - i)) ?? '' } : { kind: 'empty' }))
    case 'hindu-arabic':
      return digitsIn(n, 10).map((d) => ({ kind: 'text', text: String(d) }))
    case 'binary':
      return digitsIn(n, 2).map((b) => ({ kind: 'text', text: String(b) }))
  }
}

/**
 * Row i of k is (BOTTOM - TOP) / k tall and centred at y = TOP + (i + 0.5) x that.
 * In a row of m numerals the columns are c = min(96, (RIGHT - LEFT) / m) wide, and the numeral
 * j from the right (0 for the ones place) is centred at x = RIGHT - (j + 0.5) x c. For Egyptian,
 * Roman and Hindu–Arabic numerals j is the power of ten; for Babylonian the power of 60; for binary of 2.
 */
export function figureLayout(systems: NumberSystem[], n: number): FigureRow[] {
  const height = (BOTTOM - TOP) / systems.length
  return systems.map((system, i) => {
    const row = places(system, n)
    const column = Math.min(COLUMN, (RIGHT - LEFT) / row.length)
    return {
      system,
      top: TOP + i * height,
      height,
      y: TOP + (i + 0.5) * height,
      column,
      numerals: row.map((place, j) => ({ place, x: RIGHT - (row.length - j - 0.5) * column })),
    }
  })
}
