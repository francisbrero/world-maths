import { afterEach, describe, expect, it } from 'vitest'
import { explorables } from '../explorables'
import { Placeholder } from '../explorables/Placeholder'
import { ARTIFACT_STYLES, validateVisual, VISUAL_LIMITS, type Fail } from './validateVisual'

const fails = (value: unknown) => () => validateVisual(value, 'beats[0].visual')

describe('validateVisual', () => {
  afterEach(() => {
    delete explorables['graph-walk']
  })

  it('accepts every kind and keeps only its fields', () => {
    for (const style of ARTIFACT_STYLES) {
      expect(validateVisual({ kind: 'artifact', style, title: 'T', lines: ['a', 'b'], extra: 1 })).toEqual({ kind: 'artifact', style, title: 'T', lines: ['a', 'b'] })
    }
    expect(validateVisual({ kind: 'artifact', style: 'tablet', lines: ['a'] })).toEqual({ kind: 'artifact', style: 'tablet', lines: ['a'] })
    expect(validateVisual({ kind: 'figure', widget: 'polygon-squeeze', params: { minSides: 6, maxSides: 96 } })).toEqual({
      kind: 'figure',
      widget: 'polygon-squeeze',
      params: { minSides: 6, maxSides: 96 },
    })
    expect(validateVisual({ kind: 'portrait', name: 'N', years: '1–2' })).toEqual({ kind: 'portrait', name: 'N', years: '1–2' })
    expect(validateVisual({ kind: 'portrait', name: 'N' })).toEqual({ kind: 'portrait', name: 'N' })
    expect(validateVisual({ kind: 'formula', text: 'x² = 4', caption: 'c' })).toEqual({ kind: 'formula', text: 'x² = 4', caption: 'c' })
    expect(validateVisual({ kind: 'quote', text: 'q', by: 'b' })).toEqual({ kind: 'quote', text: 'q', by: 'b' })
    expect(validateVisual({ kind: 'map-inset', zoom: 3 })).toEqual({ kind: 'map-inset' })
  })

  it('rejects a visual that is not an object', () => {
    expect(fails('tablet')).toThrow('beats[0].visual must be an object')
    expect(fails(['artifact'])).toThrow('beats[0].visual must be an object')
  })

  it('rejects an unknown or missing kind', () => {
    expect(fails({ kind: 'photo', src: 'x.jpg' })).toThrow('beats[0].visual.kind must be one of artifact, figure, portrait, formula, quote, map-inset')
    expect(fails({ lines: ['a'] })).toThrow('beats[0].visual.kind must be one of')
  })

  it('rejects an artifact with a bad style, no lines or a bad line', () => {
    expect(fails({ kind: 'artifact', style: 'stone', lines: ['a'] })).toThrow('beats[0].visual.style must be one of tablet, papyrus, scroll, codex, letter, notebook, blackboard')
    expect(fails({ kind: 'artifact', lines: ['a'] })).toThrow('beats[0].visual.style must be one of')
    expect(fails({ kind: 'artifact', style: 'tablet' })).toThrow('beats[0].visual.lines must be a list of 1 to 5 lines')
    expect(fails({ kind: 'artifact', style: 'tablet', lines: [] })).toThrow('beats[0].visual.lines must be a list of 1 to 5 lines')
    expect(fails({ kind: 'artifact', style: 'tablet', lines: ['a', ''] })).toThrow('beats[0].visual.lines[1] must be a non-empty string')
    expect(fails({ kind: 'artifact', style: 'tablet', lines: ['a', 3] })).toThrow('beats[0].visual.lines[1] must be a non-empty string')
    expect(fails({ kind: 'artifact', style: 'tablet', title: '', lines: ['a'] })).toThrow('beats[0].visual.title must be a non-empty string')
  })

  it('rejects text too long to letter legibly', () => {
    const line = 'x'.repeat(VISUAL_LIMITS.line)
    expect(validateVisual({ kind: 'artifact', style: 'scroll', title: line, lines: Array(VISUAL_LIMITS.lines).fill(line) }).kind).toBe('artifact')
    expect(fails({ kind: 'artifact', style: 'scroll', lines: Array(VISUAL_LIMITS.lines + 1).fill('a') })).toThrow('beats[0].visual.lines must be a list of 1 to 5 lines')
    expect(fails({ kind: 'artifact', style: 'scroll', lines: [line + 'x'] })).toThrow('beats[0].visual.lines[0] must be at most 32 characters')
    expect(fails({ kind: 'artifact', style: 'scroll', title: line + 'x', lines: ['a'] })).toThrow('beats[0].visual.title must be at most 32 characters')
    expect(fails({ kind: 'quote', text: 'q'.repeat(VISUAL_LIMITS.quote + 1) })).toThrow('beats[0].visual.text must be at most 200 characters')
    expect(fails({ kind: 'formula', text: 'x', caption: 'c'.repeat(VISUAL_LIMITS.caption + 1) })).toThrow('beats[0].visual.caption must be at most 100 characters')
  })

  it('rejects line breaks and tabs, which drawn text cannot show', () => {
    expect(fails({ kind: 'artifact', style: 'letter', lines: ['one\ntwo'] })).toThrow('beats[0].visual.lines[0] must not contain line breaks or tabs')
    expect(fails({ kind: 'portrait', name: 'A\tB' })).toThrow('beats[0].visual.name must not contain line breaks or tabs')
  })

  it('rejects a portrait, formula or quote missing its text', () => {
    expect(fails({ kind: 'portrait', years: '1900' })).toThrow('beats[0].visual.name must be a non-empty string')
    expect(fails({ kind: 'portrait', name: 'N', years: 1900 })).toThrow('beats[0].visual.years must be a non-empty string')
    expect(fails({ kind: 'formula', caption: 'c' })).toThrow('beats[0].visual.text must be a non-empty string')
    expect(fails({ kind: 'quote', text: '  ' })).toThrow('beats[0].visual.text must be a non-empty string')
  })

  it('rejects a figure with an unknown widget or bad params', () => {
    expect(fails({ kind: 'figure', widget: 'pie-chart', params: {} })).toThrow('beats[0].visual.widget must be a widget kind from docs/game-cards.md')
    expect(fails({ kind: 'figure', params: {} })).toThrow('beats[0].visual.widget must be a widget kind')
    expect(fails({ kind: 'figure', widget: 'graph-walk' })).toThrow('beats[0].visual.params must be an object')
    explorables['graph-walk'] = { component: Placeholder, validate: (params) => (Array.isArray(params.nodes) ? null : 'nodes must be a list') }
    expect(fails({ kind: 'figure', widget: 'graph-walk', params: {} })).toThrow('beats[0].visual.params nodes must be a list')
    expect(validateVisual({ kind: 'figure', widget: 'graph-walk', params: { nodes: [] } }).kind).toBe('figure')
  })

  it("reports through the caller's fail, e.g. the level validator's", () => {
    const fail: Fail = (path, problem) => {
      throw new Error(`level.json: ${path} ${problem}`)
    }
    expect(() => validateVisual({ kind: 'quote' }, 'geographies[2].card.beats[1].visual', fail)).toThrow(
      'level.json: geographies[2].card.beats[1].visual.text must be a non-empty string',
    )
  })
})
