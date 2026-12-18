import { describe, expect, it } from 'vitest'
import { loadLevels } from './loadLevels'

const fixtureFiles: Record<string, unknown> = import.meta.glob('./__fixtures__/levels/*.json', { eager: true, import: 'default' })
const [first] = Object.values(fixtureFiles)

const copyOf = (data: unknown, changes: Record<string, unknown>) => ({ ...(data as object), ...changes })

describe('loadLevels', () => {
  it('loads every file in a folder, sorted by order', () => {
    expect(loadLevels(fixtureFiles).map((l) => l.id)).toEqual(['fixture-first', 'fixture-second'])
  })

  it('shows a new level when a valid file is added', () => {
    const files = { ...fixtureFiles, './__fixtures__/levels/c-new.json': copyOf(first, { id: 'fixture-new', order: 3 }) }
    expect(loadLevels(files).map((l) => l.id)).toEqual(['fixture-first', 'fixture-second', 'fixture-new'])
  })

  it('names the file and field of a malformed level', () => {
    const broken = copyOf(first, { id: 'fixture-broken', order: 9, geographies: [{ ...(first as { geographies: object[] }).geographies[0], lat: 200 }] })
    expect(() => loadLevels({ './levels/broken.json': broken })).toThrow(/^broken\.json: geographies\[0\]\.lat must be a number from -90 to 90$/)
  })

  it.each([
    ['id', { order: 7 }, /^dup\.json: id "fixture-.+" duplicates [ab]-\w+\.json$/],
    ['order', { id: 'fixture-other' }, /^dup\.json: order \d duplicates [ab]-\w+\.json$/],
  ])('rejects a duplicate %s, naming both files', (_field, changes, message) => {
    expect(() => loadLevels({ ...fixtureFiles, './levels/dup.json': copyOf(first, changes) })).toThrow(message)
  })
})
