import type { Level, Question } from './types'

/**
 * What the player has done. `done` maps a level id to the ids of its accomplished
 * geographies (geography ids are only unique within a level). `levelId` is the
 * level the player is on. Completed levels are derived, never stored.
 * `failed[levelId][geographyId]` lists the questions failed there (two wrong tries)
 * since that card last restarted; the card never shows them again until then.
 * `current[levelId][geographyId]` is the question the card moved to after the last fail,
 * so a reopened card shows it again. Absent when the card hasn't moved on since its last fail.
 */
export interface Progress {
  levelId: string | null
  done: Record<string, string[]>
  failed: Record<string, Record<string, string[]>>
  current: Record<string, Record<string, string>>
}

export const emptyProgress: Progress = { levelId: null, done: {}, failed: {}, current: {} }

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

/** Records `geographyId` as done in `levelId`, and `levelId` as the level the player is on. */
export function markDone(progress: Progress, levelId: string, geographyId: string): Progress {
  const done = progress.done[levelId] ?? []
  return {
    ...progress,
    levelId,
    done: done.includes(geographyId) ? progress.done : { ...progress.done, [levelId]: [...done, geographyId] },
  }
}

/** The ids of the questions failed at a geography since its card last restarted. */
export function failedAt(progress: Progress, levelId: string, geographyId: string): string[] {
  return progress.failed[levelId]?.[geographyId] ?? []
}

/** The id of the question the card at a geography last moved to, if any. */
export function currentAt(progress: Progress, levelId: string, geographyId: string): string | undefined {
  return progress.current[levelId]?.[geographyId]
}

/** Saves `questionId` as the question shown at a geography, or clears it when `questionId` is undefined. */
export function setCurrent(progress: Progress, levelId: string, geographyId: string, questionId?: string): Progress {
  const level = { ...progress.current[levelId] }
  if (questionId === undefined) delete level[geographyId]
  else level[geographyId] = questionId
  return { ...progress, current: { ...progress.current, [levelId]: level } }
}

/**
 * Records `questionId` as failed at a geography whose pool is `questions`. When that
 * leaves every question in the pool failed, the card restarts: its failed list is cleared.
 * The geography's current question is cleared too, until the card moves on.
 */
export function recordFail(
  progress: Progress,
  levelId: string,
  geographyId: string,
  questions: Question[],
  questionId: string,
): Progress {
  const before = failedAt(progress, levelId, geographyId)
  const ids = before.includes(questionId) ? before : [...before, questionId]
  const restart = questions.every((q) => ids.includes(q.id))
  const level = { ...progress.failed[levelId], [geographyId]: restart ? [] : ids }
  return setCurrent({ ...progress, failed: { ...progress.failed, [levelId]: level } }, levelId, geographyId)
}

/** Moves the player to `levels[index]`, or leaves progress unchanged when that level is locked. */
export function moveToLevel(levels: Level[], progress: Progress, index: number): Progress {
  const level = levels[index]
  if (!level || !isLevelUnlocked(levels, index, progress)) return progress
  return { ...progress, levelId: level.id }
}

const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isFailedMap = (value: unknown): value is Progress['failed'] =>
  isRecord(value) && Object.values(value).every((level) => isRecord(level) && Object.values(level).every(isStringList))

const isCurrentMap = (value: unknown): value is Progress['current'] =>
  isRecord(value) &&
  Object.values(value).every((level) => isRecord(level) && Object.values(level).every((id) => typeof id === 'string'))

/** Saved progress, or empty progress when nothing is saved or the saved value is unreadable. */
export function loadProgress(storage: Storage = localStorage): Progress {
  try {
    const data: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? 'null')
    if (typeof data !== 'object' || data === null) return emptyProgress
    const { levelId, done, failed, current } = data as Record<string, unknown>
    if (levelId !== null && typeof levelId !== 'string') return emptyProgress
    if (!isRecord(done) || !Object.values(done).every(isStringList)) return emptyProgress
    // A save from before failed or current questions were tracked, or an unreadable map, keeps its done locations.
    return {
      levelId,
      done: done as Record<string, string[]>,
      failed: isFailedMap(failed) ? failed : {},
      current: isCurrentMap(current) ? current : {},
    }
  } catch {
    return emptyProgress
  }
}

export function saveProgress(progress: Progress, storage: Storage = localStorage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(progress))
}
