import { getExplorable, isExplorableKind } from '../explorables'
import type { ArtifactStyle, Visual } from '../types'

export const VISUAL_KINDS = ['artifact', 'figure', 'portrait', 'formula', 'quote', 'map-inset'] as const satisfies readonly Visual['kind'][]

export const ARTIFACT_STYLES = ['tablet', 'papyrus', 'scroll', 'codex', 'letter', 'notebook', 'blackboard'] as const satisfies readonly ArtifactStyle[]

// Both lists name every member of their type: adding a kind or a style to
// types.ts without adding it here fails the typecheck.
type Exhaustive<T extends true> = T
export type CheckKinds = Exhaustive<Exclude<Visual['kind'], (typeof VISUAL_KINDS)[number]> extends never ? true : false>
export type CheckStyles = Exhaustive<Exclude<ArtifactStyle, (typeof ARTIFACT_STYLES)[number]> extends never ? true : false>

/**
 * Lengths that keep the lettering readable on a phone, where a visual is
 * about 360px wide. Longer text would be set too small to read.
 */
export const VISUAL_LIMITS = {
  /** Lines on an artifact. */
  lines: 5,
  /** Characters in an artifact's title or one of its lines. */
  line: 32,
  /** Characters in a portrait's name, or a formula. */
  short: 40,
  /** Characters in a portrait's years. */
  years: 24,
  /** Characters in a formula's caption or a quote's attribution. */
  caption: 100,
  /** Characters in a quote. */
  quote: 200,
} as const

/** Reports a problem at a path, e.g. the level validator's `fail`. Never returns. */
export type Fail = (path: string, problem: string) => never

const throwAt: Fail = (path, problem) => {
  throw new Error(`${path} ${problem}`)
}

type Obj = Record<string, unknown>
const join = (path: string, key: string) => (path ? `${path}.${key}` : key)
const isObject = (value: unknown): value is Obj => typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * Checks parsed data against the Visual type and returns it with only the
 * known fields. Calls `fail` with the failing field's path, e.g.
 * `geographies[0].card.beats[1].visual.lines`, and a problem.
 */
export function validateVisual(value: unknown, path = 'visual', fail: Fail = throwAt): Visual {
  if (!isObject(value)) fail(path, 'must be an object')
  const o = value

  // Drawn text never wraps at a line break or tab, so neither is allowed.
  const checkText = (v: unknown, at: string, max: number): string => {
    if (typeof v !== 'string' || v.trim() === '') fail(at, 'must be a non-empty string')
    if (v.length > max) fail(at, `must be at most ${max} characters`)
    if ([...v].some((ch) => ch.charCodeAt(0) < 32)) fail(at, 'must not contain line breaks or tabs')
    return v
  }
  const text = (key: string, max: number): string => checkText(o[key], join(path, key), max)
  const optional = (key: string, max: number): Obj => (o[key] === undefined ? {} : { [key]: text(key, max) })
  const oneOf = <T extends string>(key: string, allowed: readonly T[]): T => {
    const v = o[key]
    if (typeof v !== 'string' || !(allowed as readonly string[]).includes(v)) fail(join(path, key), `must be one of ${allowed.join(', ')}`)
    return v as T
  }

  const kind = oneOf('kind', VISUAL_KINDS)
  switch (kind) {
    case 'artifact': {
      const style = oneOf('style', ARTIFACT_STYLES)
      const at = join(path, 'lines')
      const lines = o.lines
      if (!Array.isArray(lines) || lines.length < 1 || lines.length > VISUAL_LIMITS.lines) {
        fail(at, `must be a list of 1 to ${VISUAL_LIMITS.lines} lines`)
      }
      const checked = lines.map((line: unknown, i) => checkText(line, `${at}[${i}]`, VISUAL_LIMITS.line))
      return { kind, style, ...optional('title', VISUAL_LIMITS.line), lines: checked }
    }
    case 'figure': {
      const widget = o.widget
      if (!isExplorableKind(widget)) fail(join(path, 'widget'), 'must be a widget kind from docs/game-cards.md')
      const params = o.params
      if (!isObject(params)) fail(join(path, 'params'), 'must be an object')
      const problem = getExplorable(widget).validate(params)
      if (problem !== null) fail(join(path, 'params'), problem)
      return { kind, widget, params }
    }
    case 'portrait':
      return { kind, name: text('name', VISUAL_LIMITS.short), ...optional('years', VISUAL_LIMITS.years) }
    case 'formula':
      return { kind, text: text('text', VISUAL_LIMITS.short), ...optional('caption', VISUAL_LIMITS.caption) }
    case 'quote':
      return { kind, text: text('text', VISUAL_LIMITS.quote), ...optional('by', VISUAL_LIMITS.caption) }
    case 'map-inset':
      return { kind }
  }
}
