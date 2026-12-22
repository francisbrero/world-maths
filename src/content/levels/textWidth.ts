// Test helper: the width of a pin's name, for the map tests in levels.test.ts,
// which run in jsdom where no text is drawn.

/**
 * Advance widths of Inter Variable at weight 500 with the pin name's 0.01em
 * letter spacing (WorldMap.css), in em, measured in Chrome. Summed, they come
 * within 3% of the drawn width of every pin name in the level files.
 */
const INTER_500: Record<string, number> = {
  "0": 0.66, "1": 0.43, "2": 0.63, "3": 0.64, "4": 0.67, "5": 0.61, "6": 0.64, "7": 0.58, "8": 0.64,
  "9": 0.64, "a": 0.58, "b": 0.63, "c": 0.59, "d": 0.63, "e": 0.6, "f": 0.39, "g": 0.63, "h": 0.61,
  "i": 0.26, "j": 0.26, "k": 0.57, "l": 0.26, "m": 0.9, "n": 0.61, "o": 0.61, "p": 0.63, "q": 0.63, "r": 0.4,
  "s": 0.55, "t": 0.35, "u": 0.61, "v": 0.58, "w": 0.84, "x": 0.57, "y": 0.59, "z": 0.57, "A": 0.72,
  "B": 0.67, "C": 0.74, "D": 0.73, "E": 0.61, "F": 0.6, "G": 0.76, "H": 0.75, "I": 0.28, "J": 0.59, "K": 0.7,
  "L": 0.58, "M": 0.92, "N": 0.77, "O": 0.78, "P": 0.65, "Q": 0.78, "R": 0.66, "S": 0.66, "T": 0.66,
  "U": 0.75, "V": 0.72, "W": 1.01, "X": 0.71, "Y": 0.71, "Z": 0.65, " ": 0.28, "(": 0.38, ")": 0.38,
  "-": 0.47, "'": 0.32, ".": 0.31, ",": 0.31, "ä": 0.58, "ö": 0.61, "ü": 0.61, "é": 0.6, "è": 0.6, "ê": 0.6,
  "á": 0.58, "à": 0.58, "í": 0.26, "ó": 0.61, "ú": 0.61, "ñ": 0.61, "ç": 0.59, "å": 0.58, "ø": 0.61,
  "Ä": 0.72, "Ö": 0.78, "Ü": 0.75, "É": 0.61,
}

/** A character missing from the table counts as wide as the widest one, W. */
const UNKNOWN = 1.01

/** Room kept for kerning and rounding. */
const SAFETY = 1.03

/** The width of `text` drawn in the pin name's font at `size` px, rounded up a little. */
export const pinNameWidth = (text: string, size: number): number =>
  [...text].reduce((sum, c) => sum + (INTER_500[c] ?? UNKNOWN), 0) * size * SAFETY
