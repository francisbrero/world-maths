import { getExplorable, isExplorableKind } from '../explorables'
import type { Question, TapHotspot } from '../types'
import type { Checker } from '../validate'

const QUESTION_TYPES = ['choice', 'order', 'estimate', 'fill', 'tap']
const BIG = Number.MAX_SAFE_INTEGER
const join = (path: string, key: string) => (path ? `${path}.${key}` : key)

/** True when `span` is a whole number of `step`s, allowing for floating-point error. */
export const onStep = (span: number, step: number): boolean => {
  const steps = span / step
  return Math.abs(steps - Math.round(steps)) < 1e-9 * Math.max(1, Math.abs(steps))
}

/** Checks one question of a level file against its type. Throws naming the file and field. */
export function validateQuestion(c: Checker, value: unknown, path: string): Question {
  const o = c.object(value, path)
  const text = (v: unknown, at: string) => c.text(v, at)
  const base = {
    id: c.string(o, 'id', path),
    prompt: c.string(o, 'prompt', path),
    hint: c.optionalString(o, 'hint', path),
    explanation: c.optionalString(o, 'explanation', path),
  }

  switch (o.type) {
    case undefined:
    case 'choice': {
      const options = c.list(o, 'options', path, 2, text)
      return {
        ...(o.type === 'choice' ? { type: 'choice' as const } : {}),
        ...base,
        options,
        answerIndex: c.number(o, 'answerIndex', path, 0, options.length - 1, true),
      }
    }

    case 'order': {
      const items = c.list(o, 'items', path, 3, text)
      items.forEach((item, i) => {
        // Repeated items would make more than one order right, and could leave no shuffle out of order.
        if (items.indexOf(item) !== i) c.fail(`${join(path, 'items')}[${i}]`, `repeats "${item}"`)
      })
      return { type: 'order', ...base, items }
    }

    case 'estimate': {
      const min = c.number(o, 'min', path, -BIG, BIG)
      const max = c.number(o, 'max', path, -BIG, BIG)
      if (max <= min) c.fail(join(path, 'max'), 'must be greater than min')
      const step = c.number(o, 'step', path, 0, BIG)
      if (step <= 0) c.fail(join(path, 'step'), 'must be greater than 0')
      if (!onStep(max - min, step)) c.fail(join(path, 'max'), `must be min plus a whole number of steps of ${step}`)
      const answer = c.number(o, 'answer', path, min, max)
      if (!onStep(answer - min, step)) c.fail(join(path, 'answer'), `must be on a step: min plus a whole number of steps of ${step}`)
      const tolerance = c.number(o, 'tolerance', path, 0, max - min)
      // Otherwise every value on the track is right, even the one the slider starts on.
      if (tolerance >= Math.max(answer - min, max - answer)) c.fail(join(path, 'tolerance'), 'must leave some of the track wrong')
      const unit = c.optionalString(o, 'unit', path)
      return { type: 'estimate', ...base, min, max, step, answer, tolerance, ...(unit === undefined ? {} : { unit }) }
    }

    case 'fill': {
      const answer = c.string(o, 'answer', path)
      const accept = o.accept === undefined ? undefined : c.list(o, 'accept', path, 1, text)
      return { type: 'fill', ...base, answer, ...(accept === undefined ? {} : { accept }) }
    }

    case 'tap': {
      const figurePath = join(path, 'figure')
      const figure = c.object(o.figure, figurePath)
      const widget = figure.widget
      if (!isExplorableKind(widget)) c.fail(join(figurePath, 'widget'), 'must be a widget kind from the catalogue in docs/game-cards.md')
      const params = c.object(figure.params, join(figurePath, 'params'))
      const problem = getExplorable(widget).validate(params)
      if (problem) c.fail(join(figurePath, 'params'), problem)
      const hotspot = (v: unknown, at: string): TapHotspot => {
        const h = c.object(v, at)
        const r = c.number(h, 'r', at, 0, 50)
        if (r <= 0) c.fail(join(at, 'r'), 'must be greater than 0')
        return { id: c.string(h, 'id', at), x: c.number(h, 'x', at, 0, 100), y: c.number(h, 'y', at, 0, 100), r, label: c.string(h, 'label', at) }
      }
      const hotspots = c.list(o, 'hotspots', path, 2, hotspot)
      c.uniqueIds(hotspots, join(path, 'hotspots'))
      const answerId = c.string(o, 'answerId', path)
      if (!hotspots.some((h) => h.id === answerId)) c.fail(join(path, 'answerId'), `must be the id of one of the hotspots, not "${answerId}"`)
      return { type: 'tap', ...base, figure: { widget, params }, hotspots, answerId }
    }

    default:
      return c.fail(join(path, 'type'), `must be one of ${QUESTION_TYPES.join(', ')}, or left out for choice`)
  }
}
