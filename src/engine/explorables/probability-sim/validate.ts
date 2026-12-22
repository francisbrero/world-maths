import { GAMES, type Game } from './math'

export interface ProbabilitySimParams {
  game: Game
  /** How many runs the "many times" button adds. */
  trials: number
  /** dice-sum: how many dice. */
  dice: number
  /** problem-of-points: the number of rounds that wins, and the score when the game stopped. */
  target: number
  score: [number, number]
  /** problem-of-points: the stake to share, if the card wants it in money. */
  stake?: number
  /** coin-runs: flips in each sequence. */
  flips: number
}

const DEFAULTS = { trials: 1000, dice: 2, target: 3, score: [2, 1] as [number, number], flips: 20 }

function isInt(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
}

/** Checks game and trials, and each game's optional params. */
export function validateProbabilitySim(params: Record<string, unknown>): string | null {
  const { game, trials, dice, target, score, stake, flips } = params
  if (!(GAMES as readonly unknown[]).includes(game)) return `probability-sim: game must be one of ${GAMES.join(', ')}`
  if (trials !== undefined && !isInt(trials, 10, 100000)) return 'probability-sim: trials must be a whole number from 10 to 100000'
  if (dice !== undefined && !isInt(dice, 1, 3)) return 'probability-sim: dice must be 1, 2 or 3'
  if (target !== undefined && !isInt(target, 2, 7)) return 'probability-sim: target must be a whole number from 2 to 7'
  const goal = (target as number | undefined) ?? DEFAULTS.target
  if (score !== undefined) {
    if (!Array.isArray(score) || score.length !== 2 || !score.every((s) => isInt(s, 0, goal - 1))) {
      return `probability-sim: score must be [a, b], whole numbers from 0 to ${goal - 1}`
    }
  }
  if (stake !== undefined && !(typeof stake === 'number' && Number.isFinite(stake) && stake > 0)) {
    return 'probability-sim: stake must be a number above 0'
  }
  if (flips !== undefined && !isInt(flips, 4, 60)) return 'probability-sim: flips must be a whole number from 4 to 60'
  return null
}

/** The params to play with: the given ones when valid, two dice otherwise. */
export function readProbabilitySimParams(params: Record<string, unknown>): ProbabilitySimParams {
  if (validateProbabilitySim(params) !== null) return { game: 'dice-sum', ...DEFAULTS }
  const p = params as Partial<ProbabilitySimParams>
  return {
    game: p.game as Game,
    trials: p.trials ?? DEFAULTS.trials,
    dice: p.dice ?? DEFAULTS.dice,
    target: p.target ?? DEFAULTS.target,
    // By default A is one round from winning and B two, whatever the target.
    score: p.score ?? (p.target !== undefined ? [p.target - 1, p.target - 2] : DEFAULTS.score),
    stake: p.stake,
    flips: p.flips ?? DEFAULTS.flips,
  }
}
