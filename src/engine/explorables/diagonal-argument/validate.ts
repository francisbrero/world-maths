import { MAX_ROWS, MIN_ROWS, SYMBOLS, type Alphabet } from './diagonal'

/**
 * Params: `rows` is how many rows to list (3 to 8), or the rows themselves as
 * strings (3 to 8 of them, each at least as long as the list, all different
 * over their first places); `alphabet` is 'binary' or 'digits'.
 */
export function validate(params: Record<string, unknown>): string | null {
  const { rows, alphabet } = params
  if (alphabet !== 'binary' && alphabet !== 'digits') return "alphabet must be 'binary' or 'digits'"
  if (typeof rows === 'number') {
    if (!Number.isInteger(rows) || rows < MIN_ROWS || rows > MAX_ROWS) {
      return `rows must be a whole number from ${MIN_ROWS} to ${MAX_ROWS}`
    }
    return null
  }
  if (!Array.isArray(rows)) return 'rows must be a number or a list of strings'
  if (rows.length < MIN_ROWS || rows.length > MAX_ROWS) return `rows must list ${MIN_ROWS} to ${MAX_ROWS} rows`
  const symbols = SYMBOLS[alphabet as Alphabet]
  for (const row of rows) {
    if (typeof row !== 'string') return 'each row must be a string'
    if (row.length < rows.length) return `each row needs at least ${rows.length} symbols`
    if (![...row].every((symbol) => symbols.includes(symbol))) return `row "${row}" uses a symbol outside the ${alphabet} alphabet`
  }
  const shown = rows.map((row: string) => row.slice(0, rows.length))
  if (new Set(shown).size !== shown.length) return 'rows must differ over the places shown'
  return null
}
