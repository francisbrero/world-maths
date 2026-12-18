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

  it('draws the base map', () => {
    const { container } = render(<WorldMap mapId="modern-world" geographies={[]} onSelect={() => {}} />)
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 960 500')
    const countries = container.querySelectorAll('.world-map__country')
    expect(countries.length).toBe(getBaseMap('modern-world').features.length)
    expect(countries.length).toBeGreaterThan(100)
  })

  it('rejects an unknown base map', () => {
    expect(() => getBaseMap('nowhere')).toThrow('Unknown base map "nowhere"')
  })

  it('places pins from lat/lon', () => {
    render(<WorldMap mapId="modern-world" geographies={geographies} onSelect={() => {}} />)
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
