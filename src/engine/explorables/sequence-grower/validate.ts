import { MAX_TERMS, SEQUENCE_KINDS, type SequenceKind } from './sequences'

/** Checks sequence-grower params: sequence is one of the catalogue's five, terms a whole number from 2 to that sequence's cap. */
export function validateSequenceGrower(params: Record<string, unknown>): string | null {
  const { sequence, terms } = params
  if (typeof sequence !== 'string' || !(SEQUENCE_KINDS as readonly string[]).includes(sequence)) {
    return `sequence-grower: sequence must be one of ${SEQUENCE_KINDS.join(', ')}`
  }
  const max = MAX_TERMS[sequence as SequenceKind]
  if (typeof terms !== 'number' || !Number.isInteger(terms) || terms < 2 || terms > max) {
    return `sequence-grower: terms must be a whole number from 2 to ${max} for ${sequence}`
  }
  return null
}
