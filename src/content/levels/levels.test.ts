import { geoContains } from 'd3-geo'
import { describe, expect, it } from 'vitest'
import { frameProjection } from '../../engine/frame'
import { labelBox, layoutMap, type Box } from '../../engine/labels'
import { getBaseMap, MAP_HEIGHT, MAP_WIDTH } from '../../engine/maps'
import { pinSize, pinSpacing, spreadPins } from '../../engine/spread'
import type { Geography, Level, Question } from '../../engine/types'
import { validateLevel } from '../../engine/validate'
import { levelFiles, levels } from './index'
import { pinNameWidth } from './textWidth'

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
    // A card in the older history format (no beats) has 2 or 3 paragraphs; validateLevel checks beats.
    if (!geography.card.beats) {
      expect(geography.card.history?.length).toBeGreaterThanOrEqual(2)
      expect(geography.card.history?.length).toBeLessThanOrEqual(3)
    }
    expect(geography.questions).toHaveLength(10)
    expect(new Set(geography.questions.map((q) => q.prompt)).size).toBe(geography.questions.length)
    for (const question of geography.questions) {
      expect(question.hint, question.id).toBeTruthy()
      expect(question.explanation, question.id).toBeTruthy()
      if ('options' in question) expect(new Set(question.options).size, question.id).toBe(question.options.length)
    }
  })
})

/**
 * The game-card rules from docs/game-cards.md (Content rules for each place),
 * for each place written as a game card (one with beats). One line per broken
 * rule, starting with the level and the place. A level file with too few or too
 * many beats never gets here: validateLevel rejects it on load, naming the file
 * and the place (tested below).
 */
const count = (n: number, thing: string) => `${n} ${thing}${n === 1 ? '' : 's'}`
const gameCardProblems = (level: Level): string[] =>
  level.geographies.flatMap((place) => {
    const beats = place.card.beats
    if (!beats) return []
    const problems: string[] = []
    if (beats.length < 2 || beats.length > 4) problems.push(`has ${count(beats.length, 'beat')}, not 2 to 4`)
    const kinds = new Set(beats.map((beat) => beat.visual.kind))
    if (kinds.size < 2) problems.push(`draws its beats with ${count(kinds.size, 'visual kind')}, not at least 2`)
    if (!place.explorable) problems.push('has no explorable')
    if (place.questions.length !== 10) problems.push(`has ${count(place.questions.length, 'question')}, not 10`)
    const others = place.questions.filter((q) => (q.type ?? 'choice') !== 'choice')
    if (others.length < 3) problems.push(`has ${count(others.length, 'question')} that aren't multiple choice, not at least 3`)
    const types = new Set(others.map((q) => q.type))
    if (types.size < 2) problems.push(`uses ${count(types.size, 'new question type')}, not at least 2`)
    return problems.map((problem) => `level ${level.id}, place ${place.id}: ${problem}`)
  })

describe('game-card content rules', () => {
  it.each(levels.map((l) => [l.id, l] as const))('hold for every place in the %s level', (_id, level) => {
    expect(gameCardProblems(level)).toEqual([])
  })

  // Each rule, checked by breaking a copy of a real game-card place.
  const level = levels.find((l) => l.geographies.some((g) => g.card.beats))!
  const at = level.geographies.findIndex((g) => g.card.beats)
  const where = `level ${level.id}, place ${level.geographies[at].id}: `
  const choice = (id: string): Question => ({ id, prompt: id, options: ['a', 'b'], answerIndex: 0 })
  const fill = (id: string): Question => ({ id, prompt: id, type: 'fill', answer: '1' })
  const order = (id: string): Question => ({ id, prompt: id, type: 'order', items: ['a', 'b', 'c'] })
  const choices = (n: number) => Array.from({ length: n }, (_, i) => choice(`c${i}`))
  const broken = (change: (place: Geography) => unknown) => {
    const copy = structuredClone(level)
    change(copy.geographies[at])
    return gameCardProblems(copy)
  }

  it('passes the copy before it is broken', () => {
    expect(broken(() => {})).toEqual([])
  })

  it.each([
    [
      '1 beat',
      (p) => (p.card.beats = p.card.beats!.slice(0, 1)),
      ['has 1 beat, not 2 to 4', 'draws its beats with 1 visual kind, not at least 2'],
    ],
    ['5 beats', (p) => (p.card.beats = [...p.card.beats!, ...p.card.beats!, ...p.card.beats!].slice(0, 5)), ['has 5 beats, not 2 to 4']],
    [
      'one visual kind',
      (p) => (p.card.beats = p.card.beats!.map((beat) => ({ ...beat, visual: p.card.beats![0].visual }))),
      ['draws its beats with 1 visual kind, not at least 2'],
    ],
    ['no explorable', (p) => delete p.explorable, ['has no explorable']],
    [
      '9 questions',
      (p) => p.questions.splice(p.questions.findIndex((q) => (q.type ?? 'choice') === 'choice'), 1),
      ['has 9 questions, not 10'],
    ],
    ['11 questions', (p) => (p.questions = [...p.questions, choice('extra')]), ['has 11 questions, not 10']],
    [
      '2 questions that are not multiple choice',
      (p) => (p.questions = [fill('f'), order('o'), ...choices(8)]),
      ["has 2 questions that aren't multiple choice, not at least 3"],
    ],
    [
      'one new question type',
      (p) => (p.questions = [fill('f1'), fill('f2'), fill('f3'), ...choices(7)]),
      ['uses 1 new question type, not at least 2'],
    ],
  ] satisfies [string, (place: Geography) => unknown, string[]][])(
    'fails a place with %s, naming the level and place',
    (_name, change, problems) => {
      expect(broken(change)).toEqual(problems.map((problem) => where + problem))
    },
  )

  it.each([1, 5])('rejects a level file whose place has %i beats on load, naming the file and the place', (count) => {
    const [path, data] = Object.entries(levelFiles).find(([, d]) => (d as Level).id === level.id)!
    const copy = structuredClone(data) as Level
    const place = copy.geographies[at]
    place.card.beats = Array.from({ length: count }, (_, i) => place.card.beats![i % place.card.beats!.length])
    expect(() => validateLevel(copy, path)).toThrow(`${path}: geographies[${at}].card.beats at "${place.id}" must be a list of 2 to 4 beats`)
  })

  it('leaves a place in the older history format alone', () => {
    expect(broken((p) => delete p.card.beats)).toEqual([])
  })
})

/** Whether two boxes share any area; written apart from labels.ts's own overlap, so a bug there can't hide here. */
const intersects = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

// The map at a laptop (1280x800), a phone (390x844) and a small phone
// (360x780) screen: its width in pixels, the label font size, the dot size and the ring round it there
// (WorldMap.css: --text-sm labels and 20px dots, 12px labels and 14px dots
// under 600px, a 3.5px ring; hovered, focused or open: scaled 1.15 with a
// 4.5px ring; keep in step). jsdom draws no text, so label widths are summed
// from a table of Inter's letter widths (textWidth.ts). Pins are nudged apart
// first, as WorldMap does.
const screens = [
  { screen: 'laptop', width: 896, font: 14, dot: 20 },
  { screen: 'phone', width: 358, font: 12, dot: 14 },
  { screen: 'small phone', width: 328, font: 12, dot: 14 },
]
const RING = 3.5
const HIGHLIGHT = { scale: 1.15, ring: 4.5 }

// Region names are drawn 10 CSS px at any map width (--map-region-size in
// index.css; keep in step), so in map units they grow as the map narrows.
// Their widths are estimated at 0.8em a letter, wider than Georgia draws them.
const REGION_FONT = 10

// Names a level's laptop map must show: the ones placed by hand next to its
// pins, which a pin or a pin's name would otherwise hide.
const mustShow: Record<string, string[]> = {
  medieval: ['Al-Andalus', 'Byzantium', 'Gurjara', 'Kerala'],
  'early-modern': ['Scotland', 'England', 'Dutch Republic'],
}

/**
 * A level's map on a screen, laid out as WorldMap does: pins nudged apart (in
 * CSS px), then each pin's name and each region name (in map units) placed.
 */
function layout(level: (typeof levels)[number], { width, font, dot }: (typeof screens)[number]) {
  const frame = frameProjection(level.geographies.map((g) => [g.lon, g.lat] as const))
  const scale = width / MAP_WIDTH
  const height = MAP_HEIGHT * scale
  const truth = level.geographies.map(({ lon, lat }) => {
    const [x, y] = frame([lon, lat])!
    return { x: x * scale, y: y * scale }
  })
  const spots = spreadPins(truth, pinSpacing(dot), width, height)
  const pins = level.geographies.map(({ name }, i) => ({ name, ...spots[i], w: pinNameWidth(name, font), h: font * 1.2 }))
  const names = getBaseMap(level.map).labels
  const size = REGION_FONT / scale
  const regions = names.map(({ name, lon, lat, alternatives = [] }) => {
    const [x, y] = frame([lon, lat])!
    const w = name.length * size * 0.8
    const others = alternatives.map((spot) => {
      const [ox, oy] = frame([spot.lon, spot.lat])!
      return { x: ox, y: oy }
    })
    return { x, y, others, box: { x: x - w / 2, y: y - size, w, h: size * 1.2 } }
  })
  const placed = layoutMap(pins, regions, MAP_WIDTH, MAP_HEIGHT, scale, pinSize(dot))
  // Shown region names, in CSS px.
  const shown = regions.flatMap(({ box }, i) => {
    const shift = placed.regions[i]
    return shift ? [{ name: names[i].name, x: (box.x + shift.dx) * scale, y: (box.y + shift.dy) * scale, w: box.w * scale, h: box.h * scale }] : []
  })
  return { width, height, truth, pins, offsets: placed.offsets, shown }
}

describe.each(levels.map((l) => [l.id, l] as const))('%s level map', (_id, level) => {
  it.each(screens)('keeps every two dots apart on a $screen, even with one highlighted', (screen) => {
    const { pins } = layout(level, screen)
    const rest = screen.dot / 2 + RING
    const lit = (screen.dot / 2 + HIGHLIGHT.ring) * HIGHLIGHT.scale
    const touching = pins.flatMap((a, i) =>
      pins.slice(i + 1).flatMap((b) => {
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        return d < 2 * rest + 2 || d <= rest + lit ? [`${a.name} / ${b.name}`] : []
      }),
    )
    expect(touching).toEqual([])
  })

  it.each(screens)('keeps every nudged pin over its true spot on a $screen', (screen) => {
    const { truth, pins } = layout(level, screen)
    const rest = screen.dot / 2 + RING
    const adrift = pins.flatMap((p, i) => (Math.hypot(p.x - truth[i].x, p.y - truth[i].y) >= rest ? [p.name] : []))
    expect(adrift).toEqual([])
  })

  it.each(screens)('puts every label clearly nearer its own dot than any other on a $screen', (screen) => {
    const { pins, offsets } = layout(level, screen)
    const gap = (b: Box, x: number, y: number) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h))
    const misread = pins.flatMap((a, i) => {
      const box = labelBox(a, offsets[i])
      const own = gap(box, a.x, a.y)
      return pins.flatMap((b, j) => (j !== i && gap(box, b.x, b.y) < own + 0.5 ? [`${a.name} label / ${b.name} dot`] : []))
    })
    expect(misread).toEqual([])
  })

  it.each(screens)('fits every label inside the map without overlap on a $screen', (screen) => {
    // A dot's ring counts: a label touching it reads as that pin's.
    const dot = screen.dot + 2 * RING
    const { width, height, pins, offsets, shown } = layout(level, screen)
    const boxes = pins.map((pin, i) => labelBox(pin, offsets[i]))
    const clashes = pins.flatMap((a, i) => [
      ...(boxes[i].x < 0 || boxes[i].y < 0 || boxes[i].x + boxes[i].w > width || boxes[i].y + boxes[i].h > height ? [`${a.name} label cut`] : []),
      ...shown.flatMap((region) => (intersects(boxes[i], region) ? [`${a.name} label / ${region.name}`] : [])),
      ...pins.flatMap((b, j) => {
        if (i === j) return []
        const dotOfB = { x: b.x - dot / 2, y: b.y - dot / 2, w: dot, h: dot }
        return [
          ...(j > i && intersects(boxes[i], boxes[j]) ? [`${a.name} label / ${b.name} label`] : []),
          ...(intersects(boxes[i], dotOfB) ? [`${a.name} label / ${b.name} dot`] : []),
        ]
      }),
    ])
    expect(clashes).toEqual([])
  })
})

describe.each(levels.map((l) => [l.id, l] as const))('%s level region names', (_id, level) => {
  it.each(screens)('are whole and clear of the pins on a $screen, and at least two show', (screen) => {
    const dot = screen.dot + 2 * RING
    const { width, height, pins, shown } = layout(level, screen)
    for (const box of shown) {
      expect(box.x, box.name).toBeGreaterThanOrEqual(0)
      expect(box.x + box.w, box.name).toBeLessThanOrEqual(width)
      expect(box.y, box.name).toBeGreaterThanOrEqual(0)
      expect(box.y + box.h, box.name).toBeLessThanOrEqual(height)
    }
    const underDots = shown.flatMap((box) => pins.flatMap((p) => (intersects(box, { x: p.x - dot / 2, y: p.y - dot / 2, w: dot, h: dot }) ? [`${box.name} / ${p.name} dot`] : [])))
    expect(underDots).toEqual([])
    const overlapping = shown.flatMap((a, i) => shown.slice(i + 1).flatMap((b) => (intersects(a, b) ? [`${a.name} / ${b.name}`] : [])))
    expect(overlapping).toEqual([])
    expect(shown.length).toBeGreaterThanOrEqual(2)
    if (screen.screen === 'laptop') expect(shown.map((box) => box.name)).toEqual(expect.arrayContaining(mustShow[level.id] ?? []))
  })
})

// A region name marks its region's land: its place, and each of its other places, is never in the sea.
describe.each([...new Set(levels.map((l) => l.map))])('%s region names', (mapId) => {
  const land = getBaseMap('ancient-world').shapes
  it.each(getBaseMap(mapId).labels.map((label) => [label.name, label] as const))('%s sits on land', (_name, { lon, lat, alternatives = [] }) => {
    for (const spot of [{ lon, lat }, ...alternatives]) expect(geoContains(land, [spot.lon, spot.lat]), `${spot.lat}, ${spot.lon}`).toBe(true)
  })
})
