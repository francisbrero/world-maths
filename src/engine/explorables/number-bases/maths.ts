// One whole number written five ways.

export const SYSTEMS = ['babylonian', 'egyptian', 'roman', 'hindu-arabic', 'binary'] as const
export type NumberSystem = (typeof SYSTEMS)[number]

export const SYSTEM_NAMES: Record<NumberSystem, string> = {
  babylonian: 'Babylonian',
  egyptian: 'Egyptian',
  roman: 'Roman',
  'hindu-arabic': 'Hindu–Arabic',
  binary: 'Binary',
}

/** The Egyptian signs only reach a million, so nine of each top out just under ten million. */
export const MAX_VALUE = 9_999_999
export const DEFAULT_MAX = 9_999
/** Roman numerals without extra marks reach MMMCMXCIX. */
export const ROMAN_MAX = 3_999

export const isSystem = (v: unknown): v is NumberSystem => (SYSTEMS as readonly unknown[]).includes(v)

/** The digits of n (at least 1) in a base, most significant first. */
export function digitsIn(n: number, base: number): number[] {
  const digits: number[] = []
  for (let rest = n; rest > 0; rest = Math.floor(rest / base)) digits.unshift(rest % base)
  return digits.length ? digits : [0]
}

const ROMAN: [number, string][] = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
]

/** Roman numerals in the usual subtractive form, or null outside 1 to 3999. */
export function toRoman(n: number): string | null {
  if (!Number.isInteger(n) || n < 1 || n > ROMAN_MAX) return null
  let out = ''
  let rest = n
  for (const [value, letters] of ROMAN) {
    while (rest >= value) {
      out += letters
      rest -= value
    }
  }
  return out
}

/** The Roman numeral split by place: 3661 is MMM, DC, LX, I. */
export function romanParts(n: number): { value: number; letters: string }[] {
  return digitsIn(n, 10)
    .map((d, i, all) => d * 10 ** (all.length - 1 - i))
    .filter((v) => v > 0)
    .map((value) => ({ value, letters: toRoman(value) ?? '' }))
}

/** The Egyptian signs, ones first: a stroke, a hobble, a coil of rope, a lotus, a finger, a tadpole, a kneeling god. */
export const EGYPTIAN_SIGNS = [
  { value: 1, one: 'stroke', many: 'strokes' },
  { value: 10, one: 'hobble', many: 'hobbles' },
  { value: 100, one: 'coil of rope', many: 'coils of rope' },
  { value: 1_000, one: 'lotus', many: 'lotuses' },
  { value: 10_000, one: 'finger', many: 'fingers' },
  { value: 100_000, one: 'tadpole', many: 'tadpoles' },
  { value: 1_000_000, one: 'kneeling god', many: 'kneeling gods' },
] as const

/** How many of each Egyptian sign, ones first. Each count is 0 to 9. */
export function egyptianCounts(n: number): number[] {
  return EGYPTIAN_SIGNS.map(({ value }) => Math.floor(n / value) % 10)
}

/** A base-60 digit as cuneiform: so many ten-wedges and so many one-wedges. */
export const wedges = (digit: number) => ({ tens: Math.floor(digit / 10), units: digit % 10 })

export interface BasesParams {
  systems: NumberSystem[]
  start: number
  max: number
}

const isWhole = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)

/** Params with safe fallbacks, so a bad file never crashes a card (validate() reports it). */
export function readParams(params: Record<string, unknown>): BasesParams {
  const listed = Array.isArray(params.systems) ? params.systems.filter(isSystem) : []
  const systems = listed.length ? [...new Set(listed)] : [...SYSTEMS]
  const max = isWhole(params.max) && params.max >= 1 ? Math.min(params.max, MAX_VALUE) : Math.max(DEFAULT_MAX, isWhole(params.start) ? Math.min(params.start, MAX_VALUE) : 1)
  const start = isWhole(params.start) && params.start >= 1 && params.start <= max ? params.start : 1
  return { systems, start, max }
}
