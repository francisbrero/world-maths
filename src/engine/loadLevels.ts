import type { Level } from './types'
import { validateLevel } from './validate'

const fileName = (path: string) => path.slice(path.lastIndexOf('/') + 1)

/**
 * Validates every discovered level file and returns the levels sorted by `order`.
 * `files` maps a file path to its parsed JSON, as `import.meta.glob` returns it.
 * Throws naming the file and field on a malformed file, and naming both files
 * when two levels share an `id` or an `order`.
 */
export function loadLevels(files: Record<string, unknown>): Level[] {
  const byId = new Map<string, string>()
  const byOrder = new Map<number, string>()
  const levels = Object.entries(files).map(([path, data]) => {
    const source = fileName(path)
    const level = validateLevel(data, source)
    const sameId = byId.get(level.id)
    if (sameId) throw new Error(`${source}: id "${level.id}" duplicates ${sameId}`)
    const sameOrder = byOrder.get(level.order)
    if (sameOrder) throw new Error(`${source}: order ${level.order} duplicates ${sameOrder}`)
    byId.set(level.id, source)
    byOrder.set(level.order, source)
    return level
  })
  return levels.sort((a, b) => a.order - b.order)
}
