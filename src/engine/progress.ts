import type { Level } from './types'

/**
 * What the player has done. `done` maps a level id to the ids of its accomplished
 * geographies (geography ids are only unique within a level). `levelId` is the
 * level the player is on. Completed levels are derived, never stored.
 */
export interface Progress {
  levelId: string | null
  done: Record<string, string[]>
}

export const emptyProgress: Progress = { levelId: null, done: {} }

const STORAGE_KEY = 'world-maths.progress'

export function isLevelComplete(level: Level, progress: Progress): boolean {
  const done = progress.done[level.id] ?? []
  return level.geographies.every((g) => done.includes(g.id))
}

/** A level is unlocked when every level before it is complete. `levels` is in play order. */
export function isLevelUnlocked(levels: Level[], index: number, progress: Progress): boolean {
  return levels.slice(0, index).every((level) => isLevelComplete(level, progress))
}

/** The saved level when it still exists and is unlocked, else the first level. */
export function currentLevelIndex(levels: Level[], progress: Progress): number {
  const index = levels.findIndex((level) => level.id === progress.levelId)
  return index > 0 && isLevelUnlocked(levels, index, progress) ? index : 0
}

export function markDone(progress: Progress, levelId: string, geographyId: string): Progress {
  const done = progress.done[levelId] ?? []
  if (done.includes(geographyId)) return progress
  return { ...progress, done: { ...progress.done, [levelId]: [...done, geographyId] } }
}

/** Moves the player to `levels[index]`, or leaves progress unchanged when that level is locked. */
export function moveToLevel(levels: Level[], progress: Progress, index: number): Progress {
  const level = levels[index]
  if (!level || !isLevelUnlocked(levels, index, progress)) return progress
  return { ...progress, levelId: level.id }
}

const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')

/** Saved progress, or empty progress when nothing is saved or the saved value is unreadable. */
export function loadProgress(storage: Storage = localStorage): Progress {
  try {
    const data: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? 'null')
    if (typeof data !== 'object' || data === null) return emptyProgress
    const { levelId, done } = data as Record<string, unknown>
    if (levelId !== null && typeof levelId !== 'string') return emptyProgress
    if (typeof done !== 'object' || done === null || Array.isArray(done)) return emptyProgress
    if (!Object.values(done).every(isStringList)) return emptyProgress
    return { levelId, done: done as Record<string, string[]> }
  } catch {
    return emptyProgress
  }
}

export function saveProgress(progress: Progress, storage: Storage = localStorage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(progress))
}

export function clearProgress(storage: Storage = localStorage): void {
  storage.removeItem(STORAGE_KEY)
}
