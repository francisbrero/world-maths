// Exact chances and simulations for the probability games.

export const GAMES = ['dice-sum', 'problem-of-points', 'coin-runs'] as const
export type Game = (typeof GAMES)[number]

/** A random number in [0, 1), Math.random by default. */
export type Rng = () => number

export function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b)
}

export interface Fraction {
  num: number
  den: number
}

export function reduce(num: number, den: number): Fraction {
  const g = gcd(num, den) || 1
  return { num: num / g, den: den / g }
}

/** Ways to roll each total with this many six-sided dice, from dice to 6 × dice. They add up to 6^dice. */
export function diceSumCounts(dice: number): number[] {
  let counts = [1] // zero dice: one way to make 0
  for (let d = 0; d < dice; d++) {
    const next = new Array(counts.length + 6).fill(0)
    counts.forEach((ways, total) => {
      for (let face = 1; face <= 6; face++) next[total + face] += ways
    })
    counts = next
  }
  return counts.slice(dice)
}

export function rollDice(dice: number, rng: Rng = Math.random): number[] {
  return Array.from({ length: dice }, () => 1 + Math.floor(rng() * 6))
}

function binomial(n: number, k: number): number {
  let r = 1
  for (let i = 1; i <= k; i++) r = (r * (n - i + 1)) / i
  return Math.round(r)
}

/**
 * The problem of points: A needs needA more rounds and B needs needB, each round a fair toss.
 * Imagine needA + needB − 1 more rounds, which settle the game whatever happens: A takes the stake
 * when B wins fewer than needB of them. So A's chance is the sum of C(n, k) for k < needB, over 2^n.
 */
export function pointsChanceA(needA: number, needB: number): Fraction {
  const n = needA + needB - 1
  let ways = 0
  for (let k = 0; k < needB; k++) ways += binomial(n, k)
  return reduce(ways, 2 ** n)
}

/** Plays the unfinished game to its end: the winner of each round, until someone reaches the target. */
export function playOut(scoreA: number, scoreB: number, target: number, rng: Rng = Math.random): ('A' | 'B')[] {
  const rounds: ('A' | 'B')[] = []
  let a = scoreA
  let b = scoreB
  while (a < target && b < target) {
    if (rng() < 0.5) {
      a++
      rounds.push('A')
    } else {
      b++
      rounds.push('B')
    }
  }
  return rounds
}

export function flipCoins(n: number, rng: Rng = Math.random): ('H' | 'T')[] {
  return Array.from({ length: n }, () => (rng() < 0.5 ? 'H' : 'T'))
}

/** The longest run of the same face: its length and where it starts (the first such run). */
export function longestRun(flips: ('H' | 'T')[]): { length: number; start: number } {
  let best = { length: 0, start: 0 }
  let start = 0
  for (let i = 1; i <= flips.length; i++) {
    if (i === flips.length || flips[i] !== flips[start]) {
      if (i - start > best.length) best = { length: i - start, start }
      start = i
    }
  }
  return best
}

/**
 * The exact chance that the longest run of the same face in n fair flips is k, for k = 1 … n
 * (index k − 1). A sequence is a first face (2 choices) and a split of n into run lengths, so the
 * sequences with every run at most k number 2 × c(n), where c(m) = c(m − 1) + … + c(m − k), c(0) = 1.
 */
export function longestRunChances(n: number): number[] {
  const atMost = (k: number) => {
    const c = [1]
    for (let m = 1; m <= n; m++) {
      let ways = 0
      for (let j = 1; j <= Math.min(k, m); j++) ways += c[m - j]
      c.push(ways)
    }
    return (2 * c[n]) / 2 ** n
  }
  const chances: number[] = []
  let below = 0
  for (let k = 1; k <= n; k++) {
    const upTo = atMost(k)
    chances.push(upTo - below)
    below = upTo
  }
  return chances
}

/** "16.7%": one decimal, or none for whole percentages. */
export function percent(p: number): string {
  const rounded = Math.round(p * 1000) / 10
  return `${rounded}%`
}

export function formatCount(n: number): string {
  return n.toLocaleString('en-US')
}
