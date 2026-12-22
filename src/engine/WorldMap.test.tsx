import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { frameProjection } from './frame'
import { labelBox, type Box } from './labels'
import { getBaseMap, MAP_HEIGHT, MAP_WIDTH, projection } from './maps'
import { pinSize, pinSpacing } from './spread'
import { WorldMap } from './WorldMap'

const geographies = [
  { id: 'a', name: 'A', lat: 0, lon: 0 },
  { id: 'b', name: 'B', lat: 30, lon: 60 },
]

function pinPosition(pin: HTMLElement): [number, number] {
  return [(parseFloat(pin.style.left) / 100) * MAP_WIDTH, (parseFloat(pin.style.top) / 100) * MAP_HEIGHT]
}

/** Whether two boxes share any area. */
const intersects = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

/** Gives jsdom a layout: the map is `width` px wide, every label 80x16 px and every dot 12 px. */
function fakeLayout(width: number) {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) {
    return this.classList.contains('world-map') ? width : 0
  })
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
    return this.classList.contains('world-map__label') ? 80 : 12
  })
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(16)
}

/** The label's offset from its dot, read back from its inline transform. */
function labelOffset(pin: HTMLElement) {
  const match = /translate\((-?[\d.e-]+)px, (-?[\d.e-]+)px\)/.exec(pin.querySelector<HTMLElement>('.world-map__label')!.style.transform)
  expect(match).not.toBeNull()
  return { dx: Number(match![1]), dy: Number(match![2]) }
}

describe('WorldMap', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('draws the modern base map with its countries and their names', () => {
    const { container } = render(<WorldMap mapId="modern-world" geographies={[]} onSelect={() => {}} />)
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 960 500')
    const root = container.querySelector<HTMLElement>('.world-map')!
    expect(root.dataset.map).toBe('modern-world')
    expect(root.dataset.theme).toBe('modern')
    const countries = container.querySelectorAll('.world-map__shape')
    expect(countries.length).toBe(getBaseMap('modern-world').shapes.features.length)
    expect(countries.length).toBeGreaterThan(100)
    expect(container.querySelector('.world-map__graticule')).toBeNull()
    const regions = [...container.querySelectorAll('.world-map__region')].map((t) => t.textContent)
    expect(regions).toEqual(getBaseMap('modern-world').labels.map((l) => l.name))
    expect(regions.length).toBeGreaterThan(0)
  })

  it.each([
    ['ancient-world', 'ancient', true],
    ['medieval-world', 'medieval', false],
    ['early-modern-world', 'early-modern', true],
  ])('draws %s: land without borders, the %s look and its region names', (mapId, theme, graticule) => {
    const { container } = render(<WorldMap mapId={mapId} geographies={[]} onSelect={() => {}} />)
    const baseMap = getBaseMap(mapId)
    const root = container.querySelector<HTMLElement>('.world-map')!
    expect(root.dataset.map).toBe(mapId)
    expect(root.dataset.theme).toBe(theme)
    const shapes = container.querySelectorAll('.world-map__shape')
    expect(shapes.length).toBe(baseMap.shapes.features.length)
    expect(shapes.length).toBeLessThan(getBaseMap('modern-world').shapes.features.length)
    expect(container.querySelector('.world-map__graticule') !== null).toBe(graticule)
    const regions = [...container.querySelectorAll('.world-map__region')].map((t) => t.textContent)
    expect(regions).toEqual(baseMap.labels.map((l) => l.name))
    expect(regions.length).toBeGreaterThan(0)
  })

  it('gives every base map its own region names', () => {
    const maps = ['modern-world', 'ancient-world', 'medieval-world', 'early-modern-world'].map(getBaseMap)
    expect(new Set(maps.map((m) => m.labels.map((l) => l.name).join('|'))).size).toBe(maps.length)
  })

  it('places region names from lat/lon', () => {
    const { container } = render(<WorldMap mapId="ancient-world" geographies={[]} onSelect={() => {}} />)
    const [label] = getBaseMap('ancient-world').labels
    const text = container.querySelector('.world-map__region')!
    const [lon, lat] = projection.invert!([Number(text.getAttribute('x')), Number(text.getAttribute('y'))])!
    expect(lon).toBeCloseTo(label.lon, 2)
    expect(lat).toBeCloseTo(label.lat, 2)
  })

  it('rejects an unknown base map', () => {
    expect(() => getBaseMap('nowhere')).toThrow('Unknown base map "nowhere"')
  })

  it.each(['modern-world', 'ancient-world'])('places pins from lat/lon on %s, framed on the geographies', (mapId) => {
    render(<WorldMap mapId={mapId} geographies={geographies} onSelect={() => {}} />)
    const frame = frameProjection(geographies.map((g) => [g.lon, g.lat] as const))
    for (const { name, lat, lon } of geographies) {
      const position = pinPosition(screen.getByRole('button', { name }))
      // Round-trips to the pin's (lon, lat): catches lat and lon swapped.
      const [x, y] = frame.invert!(position)!
      expect(x).toBeCloseTo(lon, 2)
      expect(y).toBeCloseTo(lat, 2)
      // Framed: the pins sit inside the map, away from its edges.
      expect(position[0]).toBeGreaterThan(MAP_WIDTH * 0.1)
      expect(position[0]).toBeLessThan(MAP_WIDTH * 0.9)
    }
  })

  it('places labels of close pins, in CSS pixels, where they cover no other label or dot', () => {
    // On a 324px map the pins are side by side and, even nudged apart, nearer
    // than a label's width: A's label on the right would cover B's dot. In map
    // units (960 wide) it would not.
    const width = 324
    const scale = width / MAP_WIDTH
    fakeLayout(width)
    const close = [
      { id: 'a', name: 'A', lat: 0, lon: 0 },
      { id: 'b', name: 'B', lat: 0, lon: 1.4 },
    ]
    render(<WorldMap mapId="modern-world" geographies={close} onSelect={() => {}} />)
    const pins = close.map(({ name }) => {
      const pin = screen.getByRole('button', { name })
      const [x, y] = pinPosition(pin)
      return { x: x * scale, y: y * scale, w: 80, h: 16, offset: labelOffset(pin) }
    })
    expect(Math.abs(pins[0].x - pins[1].x)).toBeLessThan(80)
    const [a, b] = pins.map((p) => labelBox(p, p.offset))
    expect(intersects(a, b)).toBe(false)
    // Clear of the other pin's ring too, not just its dot, and of its own.
    const size = pinSize(12)
    const gap = (box: Box, x: number, y: number) => Math.hypot(Math.max(box.x - x, 0, x - box.x - box.w), Math.max(box.y - y, 0, y - box.y - box.h))
    expect(gap(a, pins[0].x, pins[0].y)).toBeGreaterThan(size / 2 + 2)
    expect(gap(b, pins[1].x, pins[1].y)).toBeGreaterThan(size / 2 + 2)
    expect(intersects(a, { x: pins[1].x - size / 2, y: pins[1].y - size / 2, w: size, h: size })).toBe(false)
    expect(intersects(b, { x: pins[0].x - size / 2, y: pins[0].y - size / 2, w: size, h: size })).toBe(false)
  })

  it('nudges pins too close for their dots apart, just enough', () => {
    // About 9px apart on a 324px map: their 12px dots would overlap.
    const width = 324
    const scale = width / MAP_WIDTH
    fakeLayout(width)
    const close = [
      { id: 'a', name: 'A', lat: 0, lon: 0 },
      { id: 'b', name: 'B', lat: 0, lon: 1.2 },
      { id: 'c', name: 'C', lat: 30, lon: 40 },
    ]
    render(<WorldMap mapId="modern-world" geographies={close} onSelect={() => {}} />)
    const frame = frameProjection(close.map((g) => [g.lon, g.lat] as const))
    const truth = close.map(({ lon, lat }) => frame([lon, lat])!)
    const [a, b, c] = close.map(({ name }) => pinPosition(screen.getByRole('button', { name })))
    expect(Math.hypot(truth[0][0] - truth[1][0], truth[0][1] - truth[1][1]) * scale).toBeLessThan(12)
    expect(Math.hypot(a[0] - b[0], a[1] - b[1]) * scale).toBeGreaterThanOrEqual(pinSpacing(12))
    // Each label sits beside its own dot as drawn, clear of the other pin's ring.
    const size = pinSize(12)
    const [la, lb] = [a, b].map((spot, i) => {
      const { dx, dy } = labelOffset(screen.getByRole('button', { name: close[i].name }))
      return labelBox({ x: spot[0] * scale, y: spot[1] * scale, w: 80, h: 16 }, { dx, dy })
    })
    const ring = ([x, y]: [number, number]) => ({ x: x * scale - size / 2, y: y * scale - size / 2, w: size, h: size })
    expect(intersects(la, lb)).toBe(false)
    expect(intersects(la, ring(b))).toBe(false)
    expect(intersects(lb, ring(a))).toBe(false)
    // The far pin stays on its place.
    expect(c[0]).toBeCloseTo(truth[2][0])
    expect(c[1]).toBeCloseTo(truth[2][1])
    // Each nudged pin still covers its true spot.
    ;[a, b].forEach((spot, i) => expect(Math.hypot(spot[0] - truth[i][0], spot[1] - truth[i][1]) * scale).toBeLessThan(size / 2))
  })

  it('hides a region name a pin covers', () => {
    fakeLayout(324)
    // Every region name reports a box under the pin's dot.
    const frame = frameProjection([[0, 0]])
    const [x, y] = frame([0, 0])!
    Object.defineProperty(SVGElement.prototype, 'getBBox', { configurable: true, value: () => ({ x: x - 2, y: y - 2, width: 4, height: 4 }) })
    try {
      const { container } = render(<WorldMap mapId="ancient-world" geographies={[geographies[0]]} onSelect={() => {}} />)
      const regions = [...container.querySelectorAll('.world-map__region')]
      expect(regions.length).toBeGreaterThan(0)
      for (const region of regions) expect(region.getAttribute('visibility')).toBe('hidden')
    } finally {
      delete (SVGElement.prototype as { getBBox?: unknown }).getBBox
    }
  })

  it('moves a region name cut by the edge inside the map, and hides one whose place is off it', () => {
    fakeLayout(888)
    // Framed on one place in Italy: the medieval map's names are mostly far off it.
    const place = { id: 'p', name: 'P', lat: 43.7, lon: 10.4 }
    const frame = frameProjection([[place.lon, place.lat]])
    const labels = getBaseMap('medieval-world').labels
    // Every name is 300 by 200 map units, centred on its place.
    Object.defineProperty(SVGElement.prototype, 'getBBox', {
      configurable: true,
      value(this: SVGTextElement) {
        return { x: Number(this.getAttribute('x')) - 150, y: Number(this.getAttribute('y')) - 100, width: 300, height: 200 }
      },
    })
    try {
      const { container } = render(<WorldMap mapId="medieval-world" geographies={[place]} onSelect={() => {}} />)
      const texts = [...container.querySelectorAll<SVGTextElement>('.world-map__region')]
      const onMap = labels.map(({ lon, lat }) => {
        const [x, y] = frame([lon, lat])!
        return x >= 0 && x <= MAP_WIDTH && y >= 0 && y <= MAP_HEIGHT
      })
      expect(onMap).toContain(true)
      expect(onMap).toContain(false)
      texts.forEach((text, i) => {
        if (!onMap[i]) return expect(text.getAttribute('visibility'), labels[i].name).toBe('hidden')
        if (text.getAttribute('visibility') === 'hidden') return
        const [x, y] = [Number(text.getAttribute('x')), Number(text.getAttribute('y'))]
        expect(x - 150, labels[i].name).toBeGreaterThanOrEqual(0)
        expect(x + 150, labels[i].name).toBeLessThanOrEqual(MAP_WIDTH)
        expect(y - 100, labels[i].name).toBeGreaterThanOrEqual(0)
        expect(y + 100, labels[i].name).toBeLessThanOrEqual(MAP_HEIGHT)
      })
      // Names cut by a side edge and by the top or bottom edge where they were placed now show, moved inside.
      const shown = texts.filter((text) => text.getAttribute('visibility') !== 'hidden')
      const placedAt = (text: SVGTextElement) => frame([labels[texts.indexOf(text)].lon, labels[texts.indexOf(text)].lat])!
      expect(shown.some((text) => Number(text.getAttribute('x')) !== placedAt(text)[0])).toBe(true)
      expect(shown.some((text) => Number(text.getAttribute('y')) !== placedAt(text)[1])).toBe(true)
    } finally {
      delete (SVGElement.prototype as { getBBox?: unknown }).getBBox
    }
  })

  it.each([
    ['not yet applied', '10px', true],
    ['already applied', `${10 / (324 / MAP_WIDTH)}px`, false],
  ])('lays out region names at one CSS size on any map, the new size %s', (_case, drawnAt, allHidden) => {
    // On a 324px map, 10 CSS px names are 10 / scale map units: about 3 times
    // the size they are drawn at when the browser hasn't applied that size yet.
    fakeLayout(324)
    const real = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
      if (element.classList.contains('world-map__region')) return { fontSize: drawnAt } as CSSStyleDeclaration
      if (element.classList.contains('world-map')) return { getPropertyValue: (name: string) => (name === '--map-region-size' ? '10px' : '') } as CSSStyleDeclaration
      return real(element)
    })
    // Every name is drawn 400 map units wide, centred on its place: it fits the
    // 960-unit map as drawn, but not at 3 times that.
    Object.defineProperty(SVGElement.prototype, 'getBBox', {
      configurable: true,
      value(this: SVGTextElement) {
        return { x: Number(this.getAttribute('x')) - 200, y: Number(this.getAttribute('y')) - 10, width: 400, height: 12 }
      },
    })
    try {
      const { container } = render(<WorldMap mapId="modern-world" geographies={[]} onSelect={() => {}} />)
      const root = container.querySelector<HTMLElement>('.world-map')!
      expect(Number(root.style.getPropertyValue('--map-unit'))).toBeCloseTo(MAP_WIDTH / 324)
      const hidden = [...container.querySelectorAll('.world-map__region')].map((text) => text.getAttribute('visibility') === 'hidden')
      expect(hidden.every(Boolean)).toBe(allHidden)
    } finally {
      delete (SVGElement.prototype as { getBBox?: unknown }).getBBox
    }
  })

  it('draws a region name at its next place in the map file when a pin covers its first', () => {
    fakeLayout(888)
    // A pin on France's first place; France's next place is clear of it.
    const france = getBaseMap('early-modern-world').labels.find((l) => l.name === 'France')!
    const next = france.alternatives![0]
    const places = [
      { id: 'p', name: 'P', lat: france.lat, lon: france.lon },
      { id: 'q', name: 'Q', lat: 52, lon: 12 },
    ]
    const frame = frameProjection(places.map(({ lon, lat }) => [lon, lat] as const))
    // Every name is 4 by 4 map units, centred on where it is drawn.
    Object.defineProperty(SVGElement.prototype, 'getBBox', {
      configurable: true,
      value(this: SVGTextElement) {
        return { x: Number(this.getAttribute('x')) - 2, y: Number(this.getAttribute('y')) - 2, width: 4, height: 4 }
      },
    })
    try {
      const { container } = render(<WorldMap mapId="early-modern-world" geographies={places} onSelect={() => {}} />)
      const text = [...container.querySelectorAll<SVGTextElement>('.world-map__region')].find((t) => t.textContent === 'France')!
      expect(text.getAttribute('visibility')).not.toBe('hidden')
      const [x, y] = frame([next.lon, next.lat])!
      expect(Number(text.getAttribute('x'))).toBeCloseTo(x)
      expect(Number(text.getAttribute('y'))).toBeCloseTo(y)
    } finally {
      delete (SVGElement.prototype as { getBBox?: unknown }).getBBox
    }
  })

  it('lays the names out again once the web font has loaded', () => {
    fakeLayout(888)
    const fonts = new EventTarget()
    Object.defineProperty(document, 'fonts', { configurable: true, value: fonts })
    try {
      render(<WorldMap mapId="modern-world" geographies={[geographies[0]]} onSelect={() => {}} />)
      const pin = screen.getByRole('button', { name: 'A' })
      const before = labelOffset(pin)
      // In the web font the name is too wide for either side of its centred dot.
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
        return this.classList.contains('world-map__label') ? 460 : 12
      })
      act(() => {
        fonts.dispatchEvent(new Event('loadingdone'))
      })
      expect(labelOffset(pin)).not.toEqual(before)
    } finally {
      delete (document as { fonts?: unknown }).fonts
    }
  })

  it('marks done pins', () => {
    render(<WorldMap mapId="modern-world" geographies={geographies} doneIds={['a']} onSelect={() => {}} />)
    expect(screen.getByRole('button', { name: 'A (done)' }).dataset.state).toBe('done')
    expect(screen.getByRole('button', { name: 'B' }).dataset.state).toBe('not-done')
  })

  it('highlights the pin whose card is open, and draws a check in done dots', () => {
    const { container } = render(
      <WorldMap mapId="modern-world" geographies={geographies} doneIds={['a']} openId="b" onSelect={() => {}} />,
    )
    expect(screen.getByRole('button', { name: 'B' }).dataset.open).toBe('true')
    expect(screen.getByRole('button', { name: 'A (done)' }).dataset.open).toBeUndefined()
    expect(container.querySelectorAll('.world-map__check')).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'A (done)' }).querySelector('.world-map__check')).not.toBeNull()
  })

  it('calls onSelect with the id and the pin on click', async () => {
    const onSelect = vi.fn()
    render(<WorldMap mapId="modern-world" geographies={geographies} onSelect={onSelect} />)
    await userEvent.click(screen.getByRole('button', { name: 'B' }))
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('b', screen.getByRole('button', { name: 'B' }))
  })

  it('lets the keyboard reach and press a pin', async () => {
    const onSelect = vi.fn()
    render(<WorldMap mapId="modern-world" geographies={geographies} onSelect={onSelect} />)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'A' }))
    await userEvent.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('a', screen.getByRole('button', { name: 'A' }))
  })
})
