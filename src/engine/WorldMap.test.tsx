import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getBaseMap, MAP_HEIGHT, MAP_WIDTH, projection } from './maps'
import { WorldMap } from './WorldMap'

const geographies = [
  { id: 'a', name: 'A', lat: 0, lon: 0 },
  { id: 'b', name: 'B', lat: 30, lon: 60 },
]

function pinPosition(pin: HTMLElement): [number, number] {
  return [(parseFloat(pin.style.left) / 100) * MAP_WIDTH, (parseFloat(pin.style.top) / 100) * MAP_HEIGHT]
}

describe('WorldMap', () => {
  afterEach(cleanup)

  it('draws the modern base map with its countries', () => {
    const { container } = render(<WorldMap mapId="modern-world" geographies={[]} onSelect={() => {}} />)
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 960 500')
    const root = container.querySelector<HTMLElement>('.world-map')!
    expect(root.dataset.map).toBe('modern-world')
    expect(root.dataset.theme).toBe('modern')
    const countries = container.querySelectorAll('.world-map__shape')
    expect(countries.length).toBe(getBaseMap('modern-world').shapes.features.length)
    expect(countries.length).toBeGreaterThan(100)
    expect(container.querySelector('.world-map__graticule')).toBeNull()
    expect(container.querySelectorAll('.world-map__region').length).toBe(0)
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

  it('gives every base map its own look and its own region names', () => {
    const maps = ['modern-world', 'ancient-world', 'medieval-world', 'early-modern-world'].map(getBaseMap)
    expect(new Set(maps.map((m) => m.theme)).size).toBe(maps.length)
    expect(new Set(maps.map((m) => m.labels.map((l) => l.name).join('|'))).size).toBe(maps.length)
  })

  it.each(['ancient-world', 'medieval-world', 'early-modern-world'])('places region names from lat/lon on %s', (mapId) => {
    const { container } = render(<WorldMap mapId={mapId} geographies={[]} onSelect={() => {}} />)
    const texts = [...container.querySelectorAll('.world-map__region')]
    getBaseMap(mapId).labels.forEach((label, i) => {
      const [lon, lat] = projection.invert!([Number(texts[i].getAttribute('x')), Number(texts[i].getAttribute('y'))])!
      expect(lon).toBeCloseTo(label.lon, 2)
      expect(lat).toBeCloseTo(label.lat, 2)
    })
  })

  it('rejects an unknown base map', () => {
    expect(() => getBaseMap('nowhere')).toThrow('Unknown base map "nowhere"')
  })

  it.each(['modern-world', 'ancient-world', 'medieval-world', 'early-modern-world'])('places pins from lat/lon on %s', (mapId) => {
    render(<WorldMap mapId={mapId} geographies={geographies} onSelect={() => {}} />)
    const a = screen.getByRole('button', { name: 'A' })
    expect(parseFloat(a.style.left)).toBeCloseTo(50)
    expect(parseFloat(a.style.top)).toBeCloseTo(50)
    // Round-trips to (lon 60, lat 30): catches lat and lon swapped.
    const [lon, lat] = projection.invert!(pinPosition(screen.getByRole('button', { name: 'B' })))!
    expect(lon).toBeCloseTo(60, 2)
    expect(lat).toBeCloseTo(30, 2)
  })

  it('marks done pins', () => {
    render(<WorldMap mapId="modern-world" geographies={geographies} doneIds={['a']} onSelect={() => {}} />)
    expect(screen.getByRole('button', { name: 'A (done)' }).dataset.state).toBe('done')
    expect(screen.getByRole('button', { name: 'B' }).dataset.state).toBe('not-done')
  })

  it('calls onSelect with the id on click', async () => {
    const onSelect = vi.fn()
    render(<WorldMap mapId="modern-world" geographies={geographies} onSelect={onSelect} />)
    await userEvent.click(screen.getByRole('button', { name: 'B' }))
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('b')
  })

  it('lets the keyboard reach and press a pin', async () => {
    const onSelect = vi.fn()
    render(<WorldMap mapId="modern-world" geographies={geographies} onSelect={onSelect} />)
    await userEvent.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'A' }))
    await userEvent.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('a')
  })
})
