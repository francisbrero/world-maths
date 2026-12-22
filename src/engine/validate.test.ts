import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { explorables, type ExplorableDefinition } from './explorables'
import { Placeholder } from './explorables/Placeholder'
import { validateLevel } from './validate'

const validLevel = () => ({
  id: 'level-a',
  order: 1,
  title: 'Level A',
  period: 'Period A',
  map: 'map-a',
  geographies: [
    {
      id: 'geo-a',
      name: 'Geo A',
      lat: 10,
      lon: 20,
      card: { title: 'Card A', date: 'Date A', history: ['Paragraph A'] } as { title: string; date: string; history?: unknown; beats?: unknown; keyFact?: unknown },
      explorable: undefined as Record<string, unknown> | undefined,
      questions: [{ id: 'q-a', prompt: 'Prompt A', options: ['x', 'y'], answerIndex: 1, hint: 'Hint A' }],
    },
  ],
})

type Data = ReturnType<typeof validLevel>

const beat = (text = 'Beat text') => ({ text, visual: { kind: 'formula', text: 'x² + 10x = 39' }, alt: 'Alt text' })
const explorable = (params: Record<string, unknown> = { range: [1, 10] }) => ({ kind: 'log-scale', params, title: 'Title', prompt: 'Prompt', takeaway: 'Takeaway' })

describe('validateLevel', () => {
  it('accepts a well-formed level', () => {
    expect(validateLevel(validLevel(), 'a.json')).toEqual(expect.objectContaining({ id: 'level-a' }))
  })

  it('accepts an optional key fact of up to 160 characters', () => {
    const data = validLevel()
    data.geographies[0].card.keyFact = 'k'.repeat(160)
    expect(validateLevel(data, 'a.json').geographies[0].card.keyFact).toBe('k'.repeat(160))
    expect(validateLevel(validLevel(), 'a.json').geographies[0].card).not.toHaveProperty('keyFact')
  })

  it('accepts a story of beats in place of history', () => {
    const data = validLevel()
    data.geographies[0].card.beats = [beat(), beat(), beat(), beat()]
    data.geographies[0].card.history = undefined
    const card = validateLevel(data, 'a.json').geographies[0].card
    expect(card.beats).toHaveLength(4)
    expect(card).not.toHaveProperty('history')
    expect(validateLevel(validLevel(), 'a.json').geographies[0].card).not.toHaveProperty('beats')
  })

  it('accepts a card with both beats and history', () => {
    const data = validLevel()
    data.geographies[0].card.beats = [beat('One'), beat('Two')]
    const card = validateLevel(data, 'a.json').geographies[0].card
    expect(card.beats?.map((b) => b.text)).toEqual(['One', 'Two'])
    expect(card.history).toEqual(['Paragraph A'])
  })

  it('accepts a beat of 50 words', () => {
    const data = validLevel()
    data.geographies[0].card.beats = [beat(Array(50).fill('word').join(' ')), beat()]
    expect(() => validateLevel(data, 'a.json')).not.toThrow()
  })

  it('accepts an explorable, after its widget checks the params', () => {
    const data = validLevel()
    data.geographies[0].explorable = explorable()
    expect(validateLevel(data, 'a.json').geographies[0].explorable).toEqual(explorable())
    expect(validateLevel(validLevel(), 'a.json').geographies[0]).not.toHaveProperty('explorable')
  })

  describe('with a widget that checks its params', () => {
    const saved = explorables['log-scale']
    afterEach(() => {
      explorables['log-scale'] = saved
    })

    it('rejects bad params, naming the file, the place and the kind', () => {
      explorables['log-scale'] = { component: Placeholder, validate: (p) => (Array.isArray(p.range) ? null : 'range must be [min, max]') }
      const data = validLevel()
      data.geographies[0].explorable = explorable({ range: 10 })
      expect(() => validateLevel(data, 'a.json')).toThrow('a.json: geographies[0].explorable.params are wrong for log-scale at "geo-a": range must be [min, max]')
      data.geographies[0].explorable = explorable({ range: [1, 10] })
      expect(() => validateLevel(data, 'a.json')).not.toThrow()
    })
  })

  it.each<[string, (d: Data) => unknown, string]>([
    ['not an object', () => null, 'a.json: (root) must be an object'],
    ['missing title', (d) => ({ ...d, title: undefined }), 'a.json: title must be a non-empty string'],
    ['order not an integer', (d) => ({ ...d, order: 1.5 }), 'a.json: order must be an integer'],
    ['no geographies', (d) => ({ ...d, geographies: [] }), 'a.json: geographies must be a list of at least 1'],
    ['lat out of range', (d) => { d.geographies[0].lat = 91; return d }, 'a.json: geographies[0].lat must be a number from -90 to 90'],
    ['card history not text', (d) => { d.geographies[0].card.history = [3]; return d }, 'a.json: geographies[0].card.history[0] must be a non-empty string'],
    ['key fact empty', (d) => { d.geographies[0].card.keyFact = ' '; return d }, 'a.json: geographies[0].card.keyFact must be a non-empty string'],
    ['neither beats nor history', (d) => { d.geographies[0].card.history = undefined; return d }, 'a.json: geographies[0].card.beats must be a list of 2 to 4 beats (or give the older history)'],
    ['one beat', (d) => { d.geographies[0].card.beats = [beat()]; return d }, 'a.json: geographies[0].card.beats at "geo-a" must be a list of 2 to 4 beats'],
    ['five beats', (d) => { d.geographies[0].card.beats = [beat(), beat(), beat(), beat(), beat()]; return d }, 'a.json: geographies[0].card.beats at "geo-a" must be a list of 2 to 4 beats'],
    ['a beat over 50 words', (d) => { d.geographies[0].card.beats = [beat(), beat(Array(51).fill('word').join(' '))]; return d }, 'a.json: geographies[0].card.beats[1].text must be at most 50 words'],
    ['a beat without alt', (d) => { d.geographies[0].card.beats = [beat(), { ...beat(), alt: '' }]; return d }, 'a.json: geographies[0].card.beats[1].alt must be a non-empty string'],
    ['a beat without visual', (d) => { d.geographies[0].card.beats = [{ ...beat(), visual: undefined }, beat()]; return d }, 'a.json: geographies[0].card.beats[0].visual must be an object'],
    ['a visual without kind', (d) => { d.geographies[0].card.beats = [{ ...beat(), visual: { text: 'x' } as never }, beat()]; return d }, 'a.json: geographies[0].card.beats[0].visual.kind must be one of artifact, figure, portrait, formula, quote, map-inset'],
    ['an unknown explorable kind', (d) => { d.geographies[0].explorable = { ...explorable(), kind: 'abacus' }; return d }, 'a.json: geographies[0].explorable.kind at "geo-a" must be a widget kind from docs/game-cards.md'],
    ['explorable params not an object', (d) => { d.geographies[0].explorable = { ...explorable(), params: [1] }; return d }, 'a.json: geographies[0].explorable.params for log-scale at "geo-a" must be an object'],
    ['explorable without takeaway', (d) => { d.geographies[0].explorable = { ...explorable(), takeaway: undefined }; return d }, 'a.json: geographies[0].explorable.takeaway must be a non-empty string'],
    ['key fact too long', (d) => { d.geographies[0].card.keyFact = 'k'.repeat(161); return d }, 'a.json: geographies[0].card.keyFact must be at most 160 characters'],
    ['no questions', (d) => { d.geographies[0].questions = []; return d }, 'a.json: geographies[0].questions must be a list of at least 1'],
    ['one option', (d) => { d.geographies[0].questions[0].options = ['x']; return d }, 'a.json: geographies[0].questions[0].options must be a list of at least 2'],
    ['answerIndex out of range', (d) => { d.geographies[0].questions[0].answerIndex = 2; return d }, 'a.json: geographies[0].questions[0].answerIndex must be an integer from 0 to 1'],
    ['hint not text', (d) => { d.geographies[0].questions[0].hint = 5 as unknown as string; return d }, 'a.json: geographies[0].questions[0].hint must be a non-empty string'],
    ['duplicate question id', (d) => { d.geographies[0].questions.push({ ...d.geographies[0].questions[0] }); return d }, 'a.json: geographies[0].questions[1].id duplicates id "q-a"'],
  ])('rejects %s, naming the file and field', (_, break_, message) => {
    expect(() => validateLevel(break_(validLevel()), 'a.json')).toThrow(message)
  })
})

describe('validateLevel: question types', () => {
  // A stand-in graph-walk widget, so these tests don't depend on the real widget's params.
  const real = explorables['graph-walk']
  const stub: ExplorableDefinition = { component: Placeholder, validate: (p) => (Array.isArray(p.nodes) ? null : 'nodes must be a list') }
  beforeAll(() => {
    explorables['graph-walk'] = stub
  })
  afterAll(() => {
    if (real) explorables['graph-walk'] = real
    else delete explorables['graph-walk']
  })

  const withQuestion = (question: Record<string, unknown>) => {
    const data = validLevel() as unknown as { geographies: { questions: unknown[] }[] }
    data.geographies[0].questions = [question]
    return data
  }
  const first = (question: Record<string, unknown>) => validateLevel(withQuestion(question), 'a.json').geographies[0].questions[0]
  const base = { id: 'q', prompt: 'Prompt' }
  const order = { ...base, type: 'order', items: ['a', 'b', 'c'] }
  const estimate = { ...base, type: 'estimate', min: 0, max: 10, step: 0.5, answer: 3.5, tolerance: 0.5, unit: 'km' }
  const fill = { ...base, type: 'fill', answer: '0.5', accept: ['1/2'] }
  const tap = {
    ...base,
    type: 'tap',
    figure: { widget: 'graph-walk', params: { nodes: [] } },
    hotspots: [
      { id: 'h1', x: 20, y: 30, r: 8, label: 'North bank' },
      { id: 'h2', x: 70, y: 60, r: 8, label: 'Island' },
    ],
    answerId: 'h2',
  }

  it.each([
    ['choice with type left out', { ...base, options: ['x', 'y'], answerIndex: 0 }],
    ['choice with type written out', { ...base, type: 'choice', options: ['x', 'y'], answerIndex: 0 }],
    ['order', order],
    ['estimate', estimate],
    ['fill', fill],
    ['tap', tap],
  ])('accepts %s', (_, question) => {
    expect(first(question)).toEqual(expect.objectContaining(question))
  })

  it('accepts an estimate answer on a step even with floating-point steps', () => {
    expect(first({ ...estimate, min: 0, max: 1, step: 0.1, answer: 0.3, tolerance: 0 })).toEqual(expect.objectContaining({ answer: 0.3 }))
    // 0.3 - 0.1 is 0.19999999999999998, a hair under the step.
    expect(first({ ...estimate, min: 0.1, max: 0.3, step: 0.2, answer: 0.3, tolerance: 0 })).toEqual(expect.objectContaining({ step: 0.2 }))
  })

  const at = 'a.json: geographies[0].questions[0]'
  it.each<[string, Record<string, unknown>, string]>([
    ['an unknown type', { ...base, type: 'match' }, `${at}.type must be one of choice, order, estimate, fill, tap`],
    ['order with 2 items', { ...order, items: ['a', 'b'] }, `${at}.items must be a list of at least 3`],
    ['order with a repeated item', { ...order, items: ['a', 'b', 'a'] }, `${at}.items[2] repeats "a"`],
    ['estimate answer below min', { ...estimate, answer: -1 }, `${at}.answer must be a number from 0 to 10`],
    ['estimate answer above max', { ...estimate, answer: 10.5 }, `${at}.answer must be a number from 0 to 10`],
    ['estimate answer off a step', { ...estimate, answer: 3.2 }, `${at}.answer must be on a step`],
    ['estimate max not above min', { ...estimate, max: 0 }, `${at}.max must be greater than min`],
    ['estimate step of 0', { ...estimate, step: 0 }, `${at}.step must be greater than 0`],
    ['estimate track not a whole number of steps', { ...estimate, step: 3, answer: 3 }, `${at}.max must be min plus a whole number of steps of 3`],
    ['estimate tolerance covering the whole track', { ...estimate, tolerance: 6.5 }, `${at}.tolerance must leave some of the track wrong`],
    ['estimate negative tolerance', { ...estimate, tolerance: -1 }, `${at}.tolerance must be a number from 0 to 10`],
    ['estimate without tolerance', { ...estimate, tolerance: undefined }, `${at}.tolerance must be a number`],
    ['fill with an empty answer', { ...fill, answer: '  ' }, `${at}.answer must be a non-empty string`],
    ['fill with an empty alternative', { ...fill, accept: [''] }, `${at}.accept[0] must be a non-empty string`],
    ['tap answerId not a hotspot', { ...tap, answerId: 'h3' }, `${at}.answerId must be the id of one of the hotspots, not "h3"`],
    ['tap with an unknown widget', { ...tap, figure: { widget: 'abacus', params: {} } }, `${at}.figure.widget must be a widget kind`],
    ['tap without params', { ...tap, figure: { widget: 'graph-walk' } }, `${at}.figure.params must be an object`],
    ['tap with params its widget rejects', { ...tap, figure: { widget: 'graph-walk', params: {} } }, `${at}.figure.params nodes must be a list`],
    ['tap with one hotspot', { ...tap, hotspots: [tap.hotspots[1]] }, `${at}.hotspots must be a list of at least 2`],
    ['tap hotspot outside the box', { ...tap, hotspots: [tap.hotspots[0], { ...tap.hotspots[1], x: 101 }] }, `${at}.hotspots[1].x must be a number from 0 to 100`],
    ['tap hotspot of radius 0', { ...tap, hotspots: [tap.hotspots[0], { ...tap.hotspots[1], r: 0 }] }, `${at}.hotspots[1].r must be greater than 0`],
    ['tap hotspot without a label', { ...tap, hotspots: [tap.hotspots[0], { ...tap.hotspots[1], label: '' }] }, `${at}.hotspots[1].label must be a non-empty string`],
    ['tap hotspots sharing an id', { ...tap, hotspots: [tap.hotspots[0], { ...tap.hotspots[1], id: 'h1' }], answerId: 'h1' }, `${at}.hotspots[1].id duplicates id "h1"`],
  ])('rejects %s, naming the file and field', (_, question, message) => {
    expect(() => validateLevel(withQuestion(question), 'a.json')).toThrow(message)
  })
})
