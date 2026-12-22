import { checkAnswer } from '../checkAnswer'
import type { EstimateQuestion } from '../types'

/** Digits after the point in `n` as written, e.g. 2 for 0.25. */
const decimalsOf = (n: number): number => {
  // Very small numbers print as "1e-7" or "2.5e-8".
  const [mantissa, exponent = '0'] = String(n).split('e')
  const [, fraction = ''] = mantissa.split('.')
  return Math.max(0, fraction.length - Number(exponent))
}

/** Digits after the point that the slider's values need: those of its step and of its start. */
export const decimals = (q: EstimateQuestion): number => Math.max(decimalsOf(q.step), decimalsOf(q.min))

/** `value` moved onto the nearest step from `min`, inside [min, max], without floating-point noise. */
export function snap(q: EstimateQuestion, value: number): number {
  const steps = Math.round((value - q.min) / q.step)
  const snapped = Math.min(q.max, Math.max(q.min, q.min + steps * q.step))
  return Number(snapped.toFixed(decimals(q)))
}

/**
 * Where the slider starts: the step nearest the middle, or, when that would already be
 * right, the end of the track farther from the answer.
 */
export function startValue(q: EstimateQuestion): number {
  const middle = snap(q, (q.min + q.max) / 2)
  if (!checkAnswer(q, middle)) return middle
  return q.answer - q.min > q.max - q.answer ? q.min : q.max
}

/**
 * The lowest and highest slider values that count as right: the steps within the tolerance
 * of the answer. The answer is on a step, so it is always one of them.
 */
export function rightRange(q: EstimateQuestion): [number, number] {
  const fromMin = (value: number) => (value - q.min) / q.step
  // Nudged so a bound that is a step, give or take floating-point error, counts.
  const low = Math.max(q.min, q.min + Math.ceil(fromMin(q.answer - q.tolerance) - 1e-9) * q.step)
  const high = Math.min(q.max, q.min + Math.floor(fromMin(q.answer + q.tolerance) + 1e-9) * q.step)
  return [snap(q, low), snap(q, high)]
}

/** Units written straight after the number, with no space. */
const TIGHT_UNITS = ['%', '°', '′', '″']

/**
 * The value as shown: the step's decimals, thousands grouped only on tracks that reach 10,000
 * (so years read 1637, not 1,637), a true minus sign, and the unit.
 */
export function formatValue(q: EstimateQuestion, value: number): string {
  const d = decimals(q)
  const grouping = Math.max(Math.abs(q.min), Math.abs(q.max)) >= 10000
  const number = new Intl.NumberFormat('en', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: grouping })
    .format(value)
    .replace('-', '−')
  if (!q.unit) return number
  return TIGHT_UNITS.some((unit) => q.unit!.startsWith(unit)) ? `${number}${q.unit}` : `${number} ${q.unit}`
}

/** Where `value` sits along the track, from 0 (min) to 100 (max). */
export const percentOf = (q: EstimateQuestion, value: number): number => ((value - q.min) / (q.max - q.min)) * 100
