import type { Level } from '../../engine/types'
import { validateLevel } from '../../engine/validate'
import placeholder from './01-placeholder.json'

// Levels are listed by hand until automatic discovery lands (#11).
export const levels: Level[] = [validateLevel(placeholder, '01-placeholder.json')]
