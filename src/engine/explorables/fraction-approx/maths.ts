// The closest fraction to a target for each denominator, and how close it is.

export type Target = 'pi' | 'sqrt2' | number

export const MAX_DENOMINATOR = 100_000
/** Decimals shown when a fraction is set beside its target. */
export const SHOWN_DECIMALS = 10

export function targetValue(target: Target): number {
  if (target === 'pi') return Math.PI
  if (target === 'sqrt2') return Math.SQRT2
  return target
}

export function targetSymbol(target: Target): string {
  if (target === 'pi') return 'π'
  if (target === 'sqrt2') return '√2'
  return String(target)
}

export interface Approx {
  num: number
  den: number
  value: number
  /** |num/den - target| */
  error: number
}

/** The closest fraction with this denominator: the numerator is target × den, rounded. */
export function closest(target: number, den: number): Approx {
  const num = Math.round(target * den)
  const value = num / den
  return { num, den, value, error: Math.abs(value - target) }
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a)
  b = Math.abs(b)
  while (b) [a, b] = [b, a % b]
  return a
}

/** The same fraction in lowest terms, or null when it already is. */
export function reduced(a: Approx): { num: number; den: number } | null {
  const g = gcd(a.num, a.den)
  return g > 1 ? { num: a.num / g, den: a.den / g } : null
}

/**
 * Denominators whose closest fraction beats every smaller denominator's:
 * the best approximations, the ones worth stopping at.
 */
export function recordDenominators(target: number, maxDen: number): number[] {
  const found: number[] = []
  let best = Infinity
  for (let den = 1; den <= maxDen; den++) {
    const { error } = closest(target, den)
    // A relative margin, so 44/14 (the same number as 22/7) never counts as closer.
    if (error < best * (1 - 1e-9)) {
      found.push(den)
      best = error
      if (error === 0) break
    }
  }
  return found
}

/** How close, as a count of decimal places: -log10(error). Infinity for an exact match. */
export function closeness(error: number): number {
  return error === 0 ? Infinity : -Math.log10(error)
}

/**
 * x written with exactly this many decimals, cut (not rounded), so no digit is
 * promised that isn't there. It starts from the shortest decimal that is x
 * (9.2 is "9.2", not 9.1999…), so a target typed as a decimal reads as typed.
 * A fraction's own digits come exactly from fractionDigits().
 */
export function truncated(x: number, decimals = SHOWN_DECIMALS): string {
  const sign = x < 0 ? '-' : ''
  const shortest = String(Math.abs(x))
  const text = shortest.includes('e') ? Math.abs(x).toFixed(Math.max(decimals + 5, 20)) : shortest
  const [whole, fraction = ''] = text.split('.')
  return `${sign}${whole}.${fraction.padEnd(decimals, '0').slice(0, decimals)}`
}

/** num/den (both whole, den at least 1, num at least 0) to this many decimals, cut, by exact long division. */
export function fractionDigits(num: number, den: number, decimals = SHOWN_DECIMALS): string {
  let out = `${Math.floor(num / den)}.`
  let rest = num % den
  for (let i = 0; i < decimals; i++) {
    rest *= 10
    out += Math.floor(rest / den)
    rest %= den
  }
  return out
}

/** The leading characters two decimal strings share, without a dangling point. */
export function sharedStart(a: string, b: string): string {
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  return a.slice(0, i).replace(/\.$/, '')
}

const SUPERSCRIPT: Record<string, string> = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }

export const superscript = (n: number) => [...String(n)].map((c) => SUPERSCRIPT[c] ?? c).join('')

/** An error to three significant figures: 0.00126, or 2.67 × 10⁻⁷ when it is small. */
export function formatError(error: number): string {
  if (error === 0) return '0'
  if (error >= 1e-4) return String(Number(error.toPrecision(3)))
  const exponent = Math.floor(Math.log10(error))
  const mantissa = error / 10 ** exponent
  return `${mantissa.toFixed(2)} × 10${superscript(exponent)}`
}

export interface FractionParams {
  target: Target
  value: number
  maxDenominator: number
  highlight: [number, number][]
  /** The denominator shown first, and in figure mode. */
  denominator: number
}

const isWhole = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)

export function isTarget(v: unknown): v is Target {
  return v === 'pi' || v === 'sqrt2' || (typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 1000)
}

/** Params with safe fallbacks, so a bad file never crashes a card (validate() reports it). */
export function readParams(params: Record<string, unknown>): FractionParams {
  const target = isTarget(params.target) ? params.target : 'pi'
  const value = targetValue(target)
  const maxDenominator =
    isWhole(params.maxDenominator) && params.maxDenominator >= 2 ? Math.min(params.maxDenominator, MAX_DENOMINATOR) : 120
  const highlight = Array.isArray(params.highlight)
    ? params.highlight.filter(
        (h): h is [number, number] =>
          Array.isArray(h) && h.length === 2 && isWhole(h[0]) && isWhole(h[1]) && h[1] >= 1 && h[1] <= maxDenominator,
      )
    : []
  const denominator =
    isWhole(params.denominator) && params.denominator >= 1 && params.denominator <= maxDenominator
      ? params.denominator
      : (highlight[0]?.[1] ?? 1)
  return { target, value, maxDenominator, highlight, denominator }
}
