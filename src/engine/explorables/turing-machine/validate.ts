import { MAX_ADD_ONE_DIGITS, MAX_BERNOULLI, MAX_COPY_ONES, PROGRAMS } from './machines'

/**
 * Params: `program` is one of the catalogue programs. Optional: `input` (add-one:
 * 1 to 8 binary digits; copy: 1 to 4 ones), `upTo` (bernoulli-steps: an even
 * number from 2 to 10, the last Bernoulli number to compute) and `step` (the
 * step figure mode draws).
 */
export function validate(params: Record<string, unknown>): string | null {
  const { program, input, upTo, step } = params
  if (!(PROGRAMS as readonly unknown[]).includes(program)) return `program must be one of ${PROGRAMS.join(', ')}`
  if (input !== undefined) {
    if (typeof input !== 'string') return 'input must be a string'
    if (program === 'add-one' && !new RegExp(`^[01]{1,${MAX_ADD_ONE_DIGITS}}$`).test(input)) return `add-one input must be 1 to ${MAX_ADD_ONE_DIGITS} binary digits`
    if (program === 'copy' && !new RegExp(`^1{1,${MAX_COPY_ONES}}$`).test(input)) return `copy input must be 1 to ${MAX_COPY_ONES} ones`
    if (program === 'busy-beaver-2' || program === 'bernoulli-steps') return `${program} takes no input`
  }
  if (upTo !== undefined) {
    if (program !== 'bernoulli-steps') return 'upTo is only for bernoulli-steps'
    if (typeof upTo !== 'number' || !Number.isInteger(upTo) || upTo < 2 || upTo > MAX_BERNOULLI || upTo % 2 !== 0) {
      return `upTo must be an even number from 2 to ${MAX_BERNOULLI}`
    }
  }
  if (step !== undefined && (typeof step !== 'number' || !Number.isInteger(step) || step < 0)) return 'step must be a whole number, 0 or more'
  return null
}
