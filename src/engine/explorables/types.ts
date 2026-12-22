import type { ComponentType } from 'react'

// The widget catalogue from docs/game-cards.md.
export const EXPLORABLE_KINDS = [
  'polygon-squeeze',
  'fraction-approx',
  'unit-circle',
  'number-bases',
  'graph-walk',
  'sequence-grower',
  'series-sum',
  'signed-numbers',
  'complete-square',
  'log-scale',
  'coordinate-plot',
  'probability-sim',
  'angle-sum',
  'constructible-polygons',
  'symmetry-shuffle',
  'diagonal-argument',
  'turing-machine',
  'elliptic-curve',
  'fermat-search',
  'unit-fractions',
] as const

export type ExplorableKind = (typeof EXPLORABLE_KINDS)[number]

export type ExplorableMode = 'interactive' | 'figure'

export interface ExplorableProps {
  params: Record<string, unknown>
  /** interactive: the Try it step. figure: a still drawing for story beats and tap questions, no controls. */
  mode: ExplorableMode
  /** Called the first time the player interacts, so the card can reveal the takeaway. */
  onInteract?: () => void
}

export interface ExplorableDefinition {
  component: ComponentType<ExplorableProps>
  /** Returns an error message for bad params, or null when they are fine. */
  validate: (params: Record<string, unknown>) => string | null
}

export function isExplorableKind(value: unknown): value is ExplorableKind {
  return typeof value === 'string' && (EXPLORABLE_KINDS as readonly string[]).includes(value)
}
