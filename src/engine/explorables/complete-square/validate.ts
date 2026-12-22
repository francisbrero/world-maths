import { completeSquare } from './math'

export const SQUARE_STAGES = ['start', 'moved', 'complete'] as const
export type SquareStage = (typeof SQUARE_STAGES)[number]

export interface CompleteSquareParams {
  b: number
  c: number
  /** Figure mode only: which moment of the construction to draw. Default complete. */
  stage: SquareStage
  /**
   * Figure mode only: paint the (b/2)² corner in the accent colour, the one thing to notice. Default true.
   * false draws the corner like the rectangles, so a tap question can ask for it without giving it away.
   */
  accent: boolean
}

const FALLBACK = { b: 6, c: 16 }

function isPositive(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

/** Checks the catalogue params: b, c, and the optional stage and accent (true or false, figure mode only). */
export function validateCompleteSquare(params: Record<string, unknown>): string | null {
  const { b, c, stage, accent } = params
  if (!isPositive(b) || b > 100) return 'complete-square: b must be a number above 0 and at most 100'
  if (!isPositive(c) || c > 10000) return 'complete-square: c must be a number above 0 and at most 10000'
  if (stage !== undefined && !(SQUARE_STAGES as readonly unknown[]).includes(stage)) {
    return `complete-square: stage must be one of ${SQUARE_STAGES.join(', ')}`
  }
  if (accent !== undefined && typeof accent !== 'boolean') return 'complete-square: accent must be true or false'
  const { x, half } = completeSquare(b, c)
  if (x < b / 10 - 1e-9) {
    return 'complete-square: the root x is under a tenth of b, so the x² square would be too small to see; use a larger c'
  }
  if (half < x / 20 - 1e-9) {
    return 'complete-square: b is under a tenth of the root x, so the rectangles would be too thin to see; use a larger b'
  }
  return null
}

/** The params to draw with: the given ones when valid, a neutral example otherwise, so a card never crashes. */
export function readCompleteSquareParams(params: Record<string, unknown>): CompleteSquareParams {
  const valid = validateCompleteSquare(params) === null
  const { b, c } = valid ? (params as { b: number; c: number }) : FALLBACK
  const stage = valid && params.stage !== undefined ? (params.stage as SquareStage) : 'complete'
  return { b, c, stage, accent: !valid || params.accent !== false }
}
