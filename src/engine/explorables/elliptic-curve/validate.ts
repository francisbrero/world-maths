import { COEFFICIENT_RANGE } from './curve'

/** Keeps the rational point search (every x = p/d² in view) small. */
const MAX_VIEW = 50

const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v)

/**
 * Params: `a` and `b`, whole numbers from -10 to 10 (the sliders' range);
 * optional `showAddition` (let the player add points) and `view`
 * ({ x: [min, max], y: [min, max] }, the part of the plane drawn).
 */
export function validate(params: Record<string, unknown>): string | null {
  const { a, b, showAddition, view } = params
  for (const [name, v] of [['a', a], ['b', b]] as const) {
    if (!isInt(v) || Math.abs(v) > COEFFICIENT_RANGE) return `${name} must be a whole number from −${COEFFICIENT_RANGE} to ${COEFFICIENT_RANGE}`
  }
  if (showAddition !== undefined && typeof showAddition !== 'boolean') return 'showAddition must be true or false'
  if (view !== undefined) {
    const v = view as { x?: unknown; y?: unknown }
    for (const axis of ['x', 'y'] as const) {
      const range = v?.[axis]
      if (!Array.isArray(range) || range.length !== 2 || !range.every((n) => typeof n === 'number' && Number.isFinite(n)) || range[0] >= range[1]) {
        return `view.${axis} must be [min, max] with min below max`
      }
      if (range.some((n: number) => Math.abs(n) > MAX_VIEW)) return `view.${axis} must stay within −${MAX_VIEW} and ${MAX_VIEW}`
    }
  }
  return null
}
