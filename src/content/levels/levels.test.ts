import { describe, expect, it } from 'vitest'
import { frameProjection } from '../../engine/frame'
import { labelBox, layoutMap, placeLabels, type Box } from '../../engine/labels'
import { getBaseMap, MAP_HEIGHT, MAP_WIDTH } from '../../engine/maps'
import { validateLevel } from '../../engine/validate'
import { levelFiles, levels } from './index'

describe('level files', () => {
  it('finds at least one level', () => {
    expect(levels.length).toBeGreaterThan(0)
  })

  it.each(Object.keys(levelFiles))('%s is a valid level', (path) => {
    expect(() => validateLevel(levelFiles[path], path)).not.toThrow()
  })

  it.each(levels.map((l) => [l.id, l.map]))('level %s names a known base map (%s)', (_id, map) => {
    expect(() => getBaseMap(map)).not.toThrow()
  })
})

describe('the game', () => {
  it('opens on the Ancient level', () => {
    expect(levels[0].id).toBe('ancient')
    expect(levels[0].order).toBe(1)
  })
})

// Content-track rules from docs/content.md that validateLevel doesn't enforce.
describe.each(levels.map((l) => [l.id, l] as const))('%s level content', (_id, level) => {
  it.each(level.geographies.map((g) => [g.id, g] as const))('%s follows the content-track rules', (_geoId, geography) => {
    expect(geography.card.history.length).toBeGreaterThanOrEqual(2)
    expect(geography.card.history.length).toBeLessThanOrEqual(3)
    expect(geography.questions).toHaveLength(10)
    expect(new Set(geography.questions.map((q) => q.prompt)).size).toBe(geography.questions.length)
    for (const question of geography.questions) {
      expect(question.hint, question.id).toBeTruthy()
      expect(question.explanation, question.id).toBeTruthy()
      expect(new Set(question.options).size, question.id).toBe(question.options.length)
    }
  })
})

/** Whether two boxes share any area; written apart from labels.ts's own overlap, so a bug there can't hide here. */
const intersects = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

// The map at a laptop (1280x800) and a phone (390x844) screen: its width in
// pixels, the label font size and the dot size there (WorldMap.css: --text-sm
// labels and 20px dots, 12px labels and 14px dots under 600px; keep in step). Label
// widths are estimated from the name's length, as jsdom draws no text.
const screens = [
  { screen: 'laptop', width: 888, font: 14, dot: 20 },
  { screen: 'phone', width: 324, font: 12, dot: 14 },
]

describe.each(levels.map((l) => [l.id, l] as const))('%s level map', (_id, level) => {
  it.each(screens)('fits every label without overlap on a $screen', ({ width, font, dot }) => {
    const frame = frameProjection(level.geographies.map((g) => [g.lon, g.lat] as const))
    const scale = width / MAP_WIDTH
    const pins = level.geographies.map(({ lon, lat, name }) => {
      const [x, y] = frame([lon, lat])!
      return { name, x: x * scale, y: y * scale, w: name.length * font * 0.6, h: font * 1.2 }
    })
    const offsets = placeLabels(pins, width, MAP_HEIGHT * scale, dot)
    const boxes = pins.map((pin, i) => labelBox(pin, offsets[i]))
    const clashes = pins.flatMap((a, i) =>
      pins.flatMap((b, j) => {
        if (i === j) return []
        const dotOfB = { x: b.x - dot / 2, y: b.y - dot / 2, w: dot, h: dot }
        return [
          ...(j > i && intersects(boxes[i], boxes[j]) ? [`${a.name} label / ${b.name} label`] : []),
          ...(intersects(boxes[i], dotOfB) ? [`${a.name} label / ${b.name} dot`] : []),
        ]
      }),
    )
    expect(clashes).toEqual([])
  })
})

// Region names are 10 map units tall (WorldMap.css); their widths are
// estimated from the name's length, like the pin names above.
describe.each(levels.map((l) => [l.id, l] as const))('%s level region names', (_id, level) => {
  it.each(screens)('are whole on a $screen, and at least two show on a laptop', ({ screen, width, font, dot }) => {
    const frame = frameProjection(level.geographies.map((g) => [g.lon, g.lat] as const))
    const scale = width / MAP_WIDTH
    const pins = level.geographies.map(({ lon, lat, name }) => {
      const [x, y] = frame([lon, lat])!
      return { x: x * scale, y: y * scale, w: name.length * font * 0.6, h: font * 1.2 }
    })
    const names = getBaseMap(level.map).labels
    const regions = names.map(({ name, lon, lat }) => {
      const [x, y] = frame([lon, lat])!
      const w = name.length * 8
      return { x, y, box: { x: x - w / 2, y: y - 10, w, h: 12 } }
    })
    const placed = layoutMap(pins, regions, MAP_WIDTH, MAP_HEIGHT, scale, dot).regions
    const shown = regions.flatMap(({ box }, i) => {
      const shift = placed[i]
      return shift ? [{ name: names[i].name, x: box.x + shift.dx, y: box.y + shift.dy, w: box.w, h: box.h }] : []
    })
    for (const box of shown) {
      expect(box.x, box.name).toBeGreaterThanOrEqual(0)
      expect(box.x + box.w, box.name).toBeLessThanOrEqual(MAP_WIDTH)
      expect(box.y, box.name).toBeGreaterThanOrEqual(0)
      expect(box.y + box.h, box.name).toBeLessThanOrEqual(MAP_HEIGHT)
    }
    if (screen === 'laptop') expect(shown.length).toBeGreaterThanOrEqual(2)
  })
})
