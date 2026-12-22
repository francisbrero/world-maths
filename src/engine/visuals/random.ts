/**
 * A seeded random number generator (mulberry32): the same seed always gives
 * the same numbers, so a drawing's texture is the same on every render.
 */
export function seededRandom(seed: string): () => number {
  // FNV-1a hash of the seed.
  let a = 2166136261
  for (let i = 0; i < seed.length; i++) a = Math.imul(a ^ seed.charCodeAt(i), 16777619)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
