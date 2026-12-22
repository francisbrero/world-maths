// The maths behind the constructible-polygons widget: which regular n-gons
// can be built with ruler and compass, and why.

const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹'

/** 12 → "¹²", for exponents. */
export function sup(n: number): string {
  return String(n)
    .split('')
    .map((d) => SUPERSCRIPT[Number(d)])
    .join('')
}

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false
  for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false
  return true
}

export function isPowerOfTwo(n: number): boolean {
  if (!Number.isInteger(n) || n < 1) return false
  while (n % 2 === 0) n /= 2
  return n === 1
}

/** Prime factors with their exponents, smallest first: 360 → 2³, 3², 5. */
export function factorize(n: number): { p: number; e: number }[] {
  const out: { p: number; e: number }[] = []
  let rest = n
  for (let p = 2; p * p <= rest; p += 1) {
    let e = 0
    while (rest % p === 0) {
      rest /= p
      e += 1
    }
    if (e) out.push({ p, e })
  }
  if (rest > 1) out.push({ p: rest, e: 1 })
  return out
}

/**
 * A Fermat prime is a prime of the form 2^(2^k) + 1. If 2^m + 1 is prime then m
 * is itself a power of 2, so "a prime one more than a power of 2" is the same test.
 */
export function isFermatPrime(p: number): boolean {
  return p > 2 && isPrime(p) && isPowerOfTwo(p - 1)
}

/** 17 → "2⁴ + 1". */
export function fermatForm(p: number): string {
  return `2${sup(Math.log2(p - 1))} + 1`
}

/**
 * Whether a regular n-gon can be built with ruler and compass: exactly when n
 * is a power of 2 times distinct Fermat primes (sufficiency 1796–1801,
 * necessity 1837).
 */
export function isConstructible(n: number): boolean {
  if (!Number.isInteger(n) || n < 3) return false
  return factorize(n).every(({ p, e }) => p === 2 || (isFermatPrime(p) && e === 1))
}

export type Reason = { ok: boolean; text: string }

/** The verdict for n, its factorisation and one line per factor saying why. */
export function explain(n: number): { constructible: boolean; factors: string; reasons: Reason[] } {
  const factors = factorize(n)
  const twos = factors.find((f) => f.p === 2)
  const odd = factors.filter((f) => f.p !== 2)
  const reasons: Reason[] = []
  if (odd.length === 0) {
    reasons.push({
      ok: true,
      text: n === 4 ? 'A square: two diameters at right angles.' : 'A power of 2: start from a square and keep halving the angles at the centre.',
    })
  } else if (twos) {
    reasons.push({ ok: true, text: `2${twos.e > 1 ? sup(twos.e) : ''}: halving the angles at the centre doubles the sides, so factors of 2 are free.` })
  }
  for (const { p, e } of odd) {
    if (!isFermatPrime(p)) reasons.push({ ok: false, text: `${p} is not a Fermat prime: ${p} − 1 = ${p - 1} is not a power of 2.` })
    else if (e > 1) reasons.push({ ok: false, text: `${p}${sup(e)}: the Fermat prime ${p} may be used only once.` })
    else reasons.push({ ok: true, text: `${p} = ${fermatForm(p)}, a Fermat prime.` })
  }
  const written = factors.map(({ p, e }) => `${p}${e > 1 ? sup(e) : ''}`).join(' × ')
  return {
    constructible: isConstructible(n),
    factors: isPrime(n) ? `${n} is prime` : `${n} = ${written}`,
    reasons,
  }
}

/** The constructible n from 3 to max. */
export function constructibleUpTo(max: number): number[] {
  const out: number[] = []
  for (let n = 3; n <= max; n += 1) if (isConstructible(n)) out.push(n)
  return out
}

/** The corners of a regular n-gon of the given radius about (cx, cy), the first at the top. */
export function polygonPoints(n: number, cx: number, cy: number, r: number): { x: number; y: number }[] {
  return Array.from({ length: n }, (_, k) => {
    const t = -Math.PI / 2 + (2 * Math.PI * k) / n
    return { x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) }
  })
}
