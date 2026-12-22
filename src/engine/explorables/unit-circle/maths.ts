// Sine as a half-chord: in a circle of radius R, the chord under an angle 2θ
// at the centre is 2R sin θ, so half of it is R sin θ. A table lists the
// half-chord every few degrees of θ up to 90°.

export const DEFAULT_STEP = 15
/** The longest table the widget draws. */
export const MAX_ROWS = 96

export const toRadians = (degrees: number) => (degrees * Math.PI) / 180

/** The table's angles: one step, two steps, … up to 90°, each computed from its index so no error builds up. */
export function tableAngles(step: number): number[] {
  const rows = Math.round(90 / step)
  return Array.from({ length: rows }, (_, i) => ((i + 1) * 90) / rows)
}

/** True when the step divides 90° into whole rows, at most MAX_ROWS of them. */
export function isStep(step: unknown): step is number {
  if (typeof step !== 'number' || !Number.isFinite(step) || step <= 0 || step > 90) return false
  const rows = 90 / step
  return Math.abs(rows - Math.round(rows)) < 1e-9 && Math.round(rows) <= MAX_ROWS
}

/** The half-chord R sin θ. */
export function halfChord(degrees: number, radius = 1): number {
  // sin 90° is 1 exactly; sin of the other table angles needs no help.
  return radius * (degrees === 90 ? 1 : Math.sin(toRadians(degrees)))
}

/** The half-chord as the table shows it: 4 decimals for radius 1, whole numbers for a radius of 100 or more. */
export function formatHalfChord(value: number, radius = 1): string {
  if (radius >= 100) return String(Math.round(value))
  return value.toFixed(radius === 1 ? 4 : 2)
}

/** Degrees in degrees, minutes and seconds: 3.75 is 3°45′. */
export function formatAngle(degrees: number): string {
  const totalSeconds = Math.round(degrees * 3600)
  const d = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return `${d}°${m || s ? `${m}′` : ''}${s ? `${s}″` : ''}`
}

export interface CircleParams {
  showTable: boolean
  step: number
  radius: number
  /** The angle shown first, and in figure mode. */
  angle: number
}

/** Params with safe fallbacks, so a bad file never crashes a card (validate() reports it). */
export function readParams(params: Record<string, unknown>): CircleParams {
  const step = isStep(params.stepDegrees) ? params.stepDegrees : DEFAULT_STEP
  const radius = typeof params.radius === 'number' && params.radius > 0 && params.radius <= 1e6 ? params.radius : 1
  const snapped = (a: number) => Math.min(90, Math.max(0, Math.round(a / step) * step))
  const angle = typeof params.angle === 'number' && Number.isFinite(params.angle) ? snapped(params.angle) : snapped(30)
  return { showTable: params.showTable === true, step, radius, angle }
}
