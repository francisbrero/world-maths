import { isStep, MAX_ROWS } from './maths'

export function validate(params: Record<string, unknown>): string | null {
  const { showTable, stepDegrees, radius, angle } = params
  if (showTable !== undefined && typeof showTable !== 'boolean') return 'showTable must be true or false'
  if (stepDegrees !== undefined && !isStep(stepDegrees))
    return `stepDegrees must divide 90 into whole rows, at most ${MAX_ROWS} of them (3.75, 5, 15, …)`
  if (radius !== undefined && (typeof radius !== 'number' || !(radius > 0) || radius > 1e6))
    return 'radius must be a number above 0, at most 1000000'
  if (angle !== undefined) {
    const step = typeof stepDegrees === 'number' ? stepDegrees : 15
    const steps = typeof angle === 'number' ? angle / step : NaN
    if (!(typeof angle === 'number' && angle >= 0 && angle <= 90 && Math.abs(steps - Math.round(steps)) < 1e-9))
      return 'angle must be from 0 to 90 and a whole number of steps'
  }
  return null
}
