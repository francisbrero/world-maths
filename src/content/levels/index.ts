import { loadLevels } from '../../engine/loadLevels'

// Every JSON file in this folder is a level: add a file, get a level, no code change.
export const levelFiles: Record<string, unknown> = import.meta.glob('./*.json', { eager: true, import: 'default' })

export const levels = loadLevels(levelFiles)
