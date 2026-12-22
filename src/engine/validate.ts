import { getExplorable, isExplorableKind } from './explorables'
import type { Beat, Card, Explorable, Geography, Level, Question, Visual } from './types'

type Obj = Record<string, unknown>

/** The longest a card's `keyFact` may be, in characters. */
export const KEY_FACT_MAX = 160
/** The fewest and most beats in a card's story. */
export const BEATS_MIN = 2
export const BEATS_MAX = 4
/** The most words in a beat's text. */
export const BEAT_WORDS_MAX = 50

class Checker {
  private readonly source: string

  constructor(source: string) {
    this.source = source
  }

  fail(path: string, problem: string): never {
    throw new Error(`${this.source}: ${path || '(root)'} ${problem}`)
  }

  object(value: unknown, path: string): Obj {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) this.fail(path, 'must be an object')
    return value as Obj
  }

  text(value: unknown, path: string): string {
    if (typeof value !== 'string' || value.trim() === '') this.fail(path, 'must be a non-empty string')
    return value
  }

  string(obj: Obj, key: string, path: string): string {
    return this.text(obj[key], join(path, key))
  }

  optionalString(obj: Obj, key: string, path: string): string | undefined {
    return obj[key] === undefined ? undefined : this.string(obj, key, path)
  }

  number(obj: Obj, key: string, path: string, min: number, max: number, integer = false): number {
    const value = obj[key]
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) {
      this.fail(join(path, key), `must be ${integer ? 'an integer' : 'a number'} from ${min} to ${max}`)
    }
    return value
  }

  list<T>(obj: Obj, key: string, path: string, minLength: number, item: (value: unknown, path: string) => T): T[] {
    const value = obj[key]
    const at = join(path, key)
    if (!Array.isArray(value) || value.length < minLength) this.fail(at, `must be a list of at least ${minLength}`)
    return value.map((v, i) => item(v, `${at}[${i}]`))
  }

  uniqueIds(items: { id: string }[], path: string): void {
    const seen = new Set<string>()
    items.forEach((item, i) => {
      if (seen.has(item.id)) this.fail(`${path}[${i}].id`, `duplicates id "${item.id}"`)
      seen.add(item.id)
    })
  }
}

const join = (path: string, key: string) => (path ? `${path}.${key}` : key)

/**
 * Checks parsed level data against the content types.
 * Throws an Error naming the source file and the failing field.
 */
export function validateLevel(data: unknown, source: string): Level {
  const c = new Checker(source)
  const text = (value: unknown, path: string) => c.text(value, path)

  const question = (value: unknown, path: string): Question => {
    const o = c.object(value, path)
    const options = c.list(o, 'options', path, 2, text)
    return {
      id: c.string(o, 'id', path),
      prompt: c.string(o, 'prompt', path),
      options,
      answerIndex: c.number(o, 'answerIndex', path, 0, options.length - 1, true),
      hint: c.optionalString(o, 'hint', path),
      explanation: c.optionalString(o, 'explanation', path),
    }
  }

  // Loose until #62 checks each kind's fields.
  const visual = (value: unknown, path: string): Visual => {
    const o = c.object(value, path)
    c.string(o, 'kind', path)
    return o as Visual
  }

  const beat = (value: unknown, path: string): Beat => {
    const o = c.object(value, path)
    const beatText = c.string(o, 'text', path)
    if (beatText.trim().split(/\s+/).length > BEAT_WORDS_MAX) c.fail(join(path, 'text'), `must be at most ${BEAT_WORDS_MAX} words`)
    return { text: beatText, visual: visual(o.visual, join(path, 'visual')), alt: c.string(o, 'alt', path) }
  }

  const card = (value: unknown, path: string): Card => {
    const o = c.object(value, path)
    const keyFact = c.optionalString(o, 'keyFact', path)
    if (keyFact !== undefined && keyFact.length > KEY_FACT_MAX) c.fail(join(path, 'keyFact'), `must be at most ${KEY_FACT_MAX} characters`)
    if (o.beats === undefined && o.history === undefined) c.fail(join(path, 'beats'), `must be a list of ${BEATS_MIN} to ${BEATS_MAX} beats (or give the older history)`)
    let beats: Beat[] | undefined
    if (o.beats !== undefined) {
      beats = c.list(o, 'beats', path, BEATS_MIN, beat)
      if (beats.length > BEATS_MAX) c.fail(join(path, 'beats'), `must be a list of ${BEATS_MIN} to ${BEATS_MAX} beats`)
    }
    const history = o.history === undefined ? undefined : c.list(o, 'history', path, 1, text)
    return {
      title: c.string(o, 'title', path),
      date: c.string(o, 'date', path),
      ...(beats === undefined ? {} : { beats }),
      ...(history === undefined ? {} : { history }),
      ...(keyFact === undefined ? {} : { keyFact }),
    }
  }

  const explorable = (value: unknown, path: string, place: string): Explorable => {
    const o = c.object(value, path)
    const kind = o.kind
    if (!isExplorableKind(kind)) return c.fail(join(path, 'kind'), `at ${place} must be a widget kind from docs/game-cards.md`)
    if (typeof o.params !== 'object' || o.params === null || Array.isArray(o.params)) c.fail(join(path, 'params'), `for ${kind} at ${place} must be an object`)
    const params = o.params as Record<string, unknown>
    const problem = getExplorable(kind).validate(params)
    if (problem !== null) c.fail(join(path, 'params'), `are wrong for ${kind} at ${place}: ${problem}`)
    return {
      kind,
      params,
      title: c.string(o, 'title', path),
      prompt: c.string(o, 'prompt', path),
      takeaway: c.string(o, 'takeaway', path),
    }
  }

  const geography = (value: unknown, path: string): Geography => {
    const o = c.object(value, path)
    const id = c.string(o, 'id', path)
    const questions = c.list(o, 'questions', path, 1, question)
    c.uniqueIds(questions, join(path, 'questions'))
    return {
      id,
      name: c.string(o, 'name', path),
      lat: c.number(o, 'lat', path, -90, 90),
      lon: c.number(o, 'lon', path, -180, 180),
      card: card(o.card, join(path, 'card')),
      ...(o.explorable === undefined ? {} : { explorable: explorable(o.explorable, join(path, 'explorable'), `"${id}"`) }),
      questions,
    }
  }

  const o = c.object(data, '')
  const geographies = c.list(o, 'geographies', '', 1, geography)
  c.uniqueIds(geographies, 'geographies')
  return {
    id: c.string(o, 'id', ''),
    order: c.number(o, 'order', '', 0, Number.MAX_SAFE_INTEGER, true),
    title: c.string(o, 'title', ''),
    period: c.string(o, 'period', ''),
    map: c.string(o, 'map', ''),
    geographies,
  }
}
