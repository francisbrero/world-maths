import { describe, expect, it } from 'vitest'
import { frameProjection, MAX_ZOOM } from './frame'
import { MAP_HEIGHT, MAP_WIDTH, projection } from './maps'

const inside = ([x, y]: [number, number], margin: number) =>
  x >= MAP_WIDTH * margin - 1e-6 && x <= MAP_WIDTH * (1 - margin) + 1e-6 && y >= MAP_HEIGHT * margin - 1e-6 && y <= MAP_HEIGHT * (1 - margin) + 1e-6

describe('frameProjection', () => {
  it('shows the whole world when there are no places', () => {
    const frame = frameProjection([])
    expect(frame.scale()).toBe(projection.scale())
    expect(frame.translate()).toEqual(projection.translate())
  })

  it('zooms in on places close together and keeps every one inside the map, clear of the edges', () => {
    const places: [number, number][] = [
      [29.92, 31.2],
      [32.64, 25.7],
      [44.42, 32.54],
    ]
    const frame = frameProjection(places)
    expect(frame.scale()).toBeGreaterThan(projection.scale() * 2)
    for (const place of places) expect(inside(frame(place)!, 0.15)).toBe(true)
  })

  it('keeps the whole world when places span it', () => {
    const frame = frameProjection([
      [-170, -60],
      [170, 70],
    ])
    expect(frame.scale()).toBeCloseTo(projection.scale())
    expect(frame.translate()).toEqual(projection.translate())
  })

  it('zooms in at most MAX_ZOOM times, centred on a single place', () => {
    const frame = frameProjection([[10, 20]])
    expect(frame.scale()).toBeCloseTo(projection.scale() * MAX_ZOOM)
    const [x, y] = frame([10, 20])!
    expect(x).toBeCloseTo(MAP_WIDTH / 2)
    expect(y).toBeCloseTo(MAP_HEIGHT / 2)
  })

  it('never shows past the edge of the world map', () => {
    // A place at the far east: the frame stops at the map's right edge instead of centring it.
    const frame = frameProjection([[179.9, 0]])
    expect(frame([180, 0])![0]).toBeCloseTo(MAP_WIDTH, 0)
  })
})
