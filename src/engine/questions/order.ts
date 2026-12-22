/** `list` with the item at `from` moved to `to`. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

/**
 * The items shuffled, never in their given order (for two or more distinct items): a
 * Fisher–Yates shuffle, rotated by one place when it happens to come out in order.
 */
export function shuffleOrder<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const next = [...items]
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[next[i], next[j]] = [next[j], next[i]]
  }
  const inOrder = next.every((item, i) => item === items[i])
  return inOrder && next.length > 1 ? [...next.slice(1), next[0]] : next
}

/** Whether two lists hold the same items in the same order. */
export const sameOrder = <T>(a: readonly T[], b: readonly T[]): boolean => a.length === b.length && a.every((item, i) => item === b[i])
