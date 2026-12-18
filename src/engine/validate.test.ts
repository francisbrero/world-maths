import { describe, expect, it } from 'vitest'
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
      card: { title: 'Card A', date: 'Date A', history: ['Paragraph A'] },
      questions: [{ id: 'q-a', prompt: 'Prompt A', options: ['x', 'y'], answerIndex: 1, hint: 'Hint A' }],
    },
  ],
})

type Data = ReturnType<typeof validLevel>

describe('validateLevel', () => {
  it('accepts a well-formed level', () => {
    expect(validateLevel(validLevel(), 'a.json')).toEqual(expect.objectContaining({ id: 'level-a' }))
  })

  it.each<[string, (d: Data) => unknown, string]>([
    ['not an object', () => null, 'a.json: (root) must be an object'],
    ['missing title', (d) => ({ ...d, title: undefined }), 'a.json: title must be a non-empty string'],
    ['order not an integer', (d) => ({ ...d, order: 1.5 }), 'a.json: order must be an integer'],
    ['no geographies', (d) => ({ ...d, geographies: [] }), 'a.json: geographies must be a list of at least 1'],
    ['lat out of range', (d) => { d.geographies[0].lat = 91; return d }, 'a.json: geographies[0].lat must be a number from -90 to 90'],
    ['card history not text', (d) => { d.geographies[0].card.history = [3 as unknown as string]; return d }, 'a.json: geographies[0].card.history[0] must be a non-empty string'],
    ['no questions', (d) => { d.geographies[0].questions = []; return d }, 'a.json: geographies[0].questions must be a list of at least 1'],
    ['one option', (d) => { d.geographies[0].questions[0].options = ['x']; return d }, 'a.json: geographies[0].questions[0].options must be a list of at least 2'],
    ['answerIndex out of range', (d) => { d.geographies[0].questions[0].answerIndex = 2; return d }, 'a.json: geographies[0].questions[0].answerIndex must be an integer from 0 to 1'],
    ['hint not text', (d) => { d.geographies[0].questions[0].hint = 5 as unknown as string; return d }, 'a.json: geographies[0].questions[0].hint must be a non-empty string'],
    ['duplicate question id', (d) => { d.geographies[0].questions.push({ ...d.geographies[0].questions[0] }); return d }, 'a.json: geographies[0].questions[1].id duplicates id "q-a"'],
  ])('rejects %s, naming the file and field', (_, break_, message) => {
    expect(() => validateLevel(break_(validLevel()), 'a.json')).toThrow(message)
  })
})
