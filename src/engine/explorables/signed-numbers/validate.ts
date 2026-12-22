import { OPERATIONS, apply } from './signed'

const isWhole = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value)

/** Checks signed-numbers params: range [min, max] of whole numbers around zero, operations a subset of add, subtract, multiply. */
export function validateSignedNumbers(params: Record<string, unknown>): string | null {
  const { range, operations, start, example } = params
  if (!Array.isArray(range) || range.length !== 2 || !isWhole(range[0]) || !isWhole(range[1])) {
    return 'signed-numbers: range must be [min, max], two whole numbers'
  }
  const [min, max] = range
  if (min >= 0 || max <= 0) return 'signed-numbers: range must run from below zero to above it'
  if (max - min > 40) return 'signed-numbers: range can span at most 40'
  if (operations !== undefined) {
    if (!Array.isArray(operations) || operations.length === 0) return 'signed-numbers: operations must list at least one operation'
    for (const op of operations) {
      if (!(OPERATIONS as readonly unknown[]).includes(op)) return `signed-numbers: operations must be from ${OPERATIONS.join(', ')}`
    }
    if (new Set(operations).size !== operations.length) return 'signed-numbers: operations must not repeat'
  }
  const inRange = (n: number) => n >= min && n <= max
  if (start !== undefined && (!isWhole(start) || !inRange(start))) return 'signed-numbers: start must be a whole number in the range'
  if (start === 0 && Array.isArray(operations) && operations.length === 1 && operations[0] === 'multiply') {
    return 'signed-numbers: with multiply as the only operation, start must not be 0 (every product would be 0)'
  }
  if (example !== undefined) {
    if (typeof example !== 'object' || example === null) return 'signed-numbers: example must be { start, operation, amount }'
    const { start: from, operation, amount } = example as Record<string, unknown>
    if (!isWhole(from) || !inRange(from)) return 'signed-numbers: example start must be a whole number in the range'
    if (!(OPERATIONS as readonly unknown[]).includes(operation)) return `signed-numbers: example operation must be one of ${OPERATIONS.join(', ')}`
    if (!isWhole(amount)) return 'signed-numbers: example amount must be a whole number'
    if (!inRange(apply(from, operation as (typeof OPERATIONS)[number], amount))) return 'signed-numbers: example must land in the range'
  }
  return null
}
