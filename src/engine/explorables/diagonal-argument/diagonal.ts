// The maths of the diagonal argument: a list of rows, its diagonal, and a new
// row that differs from row i at place i, so it equals none of them.

export type Alphabet = 'binary' | 'digits'

export const MIN_ROWS = 3
export const MAX_ROWS = 8

export const SYMBOLS: Record<Alphabet, readonly string[]> = {
  binary: ['0', '1'],
  digits: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
}

/**
 * The symbols a player may put in the new row. Digits leave out 0 and 9, as
 * flipDiagonal does: a number ending in 0s or 9s has a second decimal form
 * (0.1999... is 0.2000...), which might be on the list.
 */
export const NEW_ROW_SYMBOLS: Record<Alphabet, readonly string[]> = {
  binary: SYMBOLS.binary,
  digits: ['1', '2', '3', '4', '5', '6', '7', '8'],
}

/** A small seeded generator (mulberry32), so a list is the same on every render. */
function random(seed: number): () => number {
  let t = seed >>> 0
  return () => {
    t = (t + 0x6d2b79f5) >>> 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

/** `count` different rows of `count` symbols each, drawn from the alphabet with a fixed seed. */
export function makeRows(count: number, alphabet: Alphabet, seed = 1): string[][] {
  const symbols = SYMBOLS[alphabet]
  const next = random(seed)
  const rows: string[][] = []
  const seen = new Set<string>()
  while (rows.length < count) {
    const row = Array.from({ length: count }, () => symbols[Math.floor(next() * symbols.length)])
    const key = row.join('')
    if (seen.has(key)) continue
    seen.add(key)
    rows.push(row)
  }
  return rows
}

/** Rows given as strings, cut to a square: as many places as there are rows. */
export function rowsFromStrings(rows: readonly string[]): string[][] {
  return rows.map((row) => [...row].slice(0, rows.length))
}

/** The diagonal: place i of row i. */
export function diagonal(rows: readonly (readonly string[])[]): string[] {
  return rows.map((row, i) => row[i])
}

/**
 * Change every diagonal symbol. Binary swaps 0 and 1. Digits use 5, or 4 where
 * the diagonal has a 5: never 0 or 9, so the new number can't be one of the
 * listed numbers written another way (0.1999... is 0.2000...).
 */
export function flipDiagonal(rows: readonly (readonly string[])[], alphabet: Alphabet): string[] {
  return diagonal(rows).map((symbol) => {
    if (alphabet === 'binary') return symbol === '0' ? '1' : '0'
    return symbol === '5' ? '4' : '5'
  })
}

/** For each row i: true when the new row is filled at place i and differs from row i there. */
export function differences(newRow: readonly (string | null)[], rows: readonly (readonly string[])[]): boolean[] {
  return rows.map((row, i) => newRow[i] != null && newRow[i] !== row[i])
}

/** The next symbol a new row may use (see NEW_ROW_SYMBOLS), wrapping round; an empty place starts at the first one. */
export function stepSymbol(symbol: string | null, alphabet: Alphabet, direction: 1 | -1 = 1): string {
  const symbols = NEW_ROW_SYMBOLS[alphabet]
  if (symbol == null) return direction === 1 ? symbols[0] : symbols[symbols.length - 1]
  const index = symbols.indexOf(symbol)
  return symbols[(index + direction + symbols.length) % symbols.length]
}
