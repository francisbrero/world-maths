import { geoPath } from 'd3-geo'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { frameProjection } from './frame'
import { coveredBy, placeLabels, type Box, type Offset } from './labels'
import { getBaseMap, graticule, MAP_HEIGHT, MAP_WIDTH } from './maps'
import type { Geography } from './types'
import './WorldMap.css'

export interface WorldMapProps {
  /** Id of the base map, from the level's `map` field. */
  mapId: string
  geographies: Pick<Geography, 'id' | 'name' | 'lat' | 'lon'>[]
  /** Ids of the geographies the player has completed. */
  doneIds?: readonly string[]
  /** Id of the geography whose card is open: its pin stays highlighted. */
  openId?: string | null
  onSelect: (geographyId: string) => void
}

/**
 * A world map as SVG, drawn from the named base map and framed on the
 * geographies, with one pin button per geography. Each pin's label is placed
 * beside its dot where it covers no other label or dot; a region name under
 * a dot, or under a label that can't avoid it, is hidden.
 */
export function WorldMap({ mapId, geographies, doneIds = [], openId = null, onSelect }: WorldMapProps) {
  const baseMap = getBaseMap(mapId)
  const projection = useMemo(() => frameProjection(geographies.map(({ lon, lat }) => [lon, lat] as const)), [geographies])
  const path = useMemo(() => geoPath(projection), [projection])
  const shapes = useMemo(() => baseMap.shapes.features.map((f) => path(f) ?? ''), [baseMap, path])
  const pins = useMemo(() => geographies.map(({ lon, lat }) => projection([lon, lat]) ?? [0, 0]), [geographies, projection])

  const rootRef = useRef<HTMLDivElement>(null)
  const [placed, setPlaced] = useState<{ offsets: Offset[]; hiddenRegions: boolean[] }>({ offsets: [], hiddenRegions: [] })

  // Label sizes and the map's width are only known once drawn, and change
  // with the screen: measure, then place the labels in CSS pixels.
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const place = () => {
      const width = root.clientWidth
      if (!width) return
      const scale = width / MAP_WIDTH
      const buttons = [...root.querySelectorAll<HTMLElement>('.world-map__pin')]
      const labels = buttons.map((button, i) => {
        const label = button.querySelector<HTMLElement>('.world-map__label')
        return { x: pins[i][0] * scale, y: pins[i][1] * scale, w: label?.offsetWidth ?? 0, h: label?.offsetHeight ?? 0 }
      })
      const regions: Box[] = [...root.querySelectorAll<SVGTextElement>('.world-map__region')].flatMap((text) => {
        if (typeof text.getBBox !== 'function') return []
        const { x, y, width: w, height: h } = text.getBBox()
        return [{ x: x * scale, y: y * scale, w: w * scale, h: h * scale }]
      })
      const dot = buttons[0]?.offsetWidth ?? 0
      const offsets = placeLabels(labels, width, MAP_HEIGHT * scale, dot, regions)
      setPlaced({ offsets, hiddenRegions: coveredBy(regions, labels, offsets, dot) })
    }
    place()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(place)
    observer.observe(root)
    return () => observer.disconnect()
  }, [pins])

  return (
    <div ref={rootRef} className="world-map" data-map={mapId} data-theme={baseMap.theme}>
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden="true">
        <path className="world-map__sphere" d={path({ type: 'Sphere' }) ?? ''} />
        {baseMap.graticule && <path className="world-map__graticule" d={path(graticule) ?? ''} />}
        {shapes.map((d, i) => (
          <path key={i} className="world-map__shape" d={d} />
        ))}
        {baseMap.labels.map(({ name, lat, lon }, i) => {
          const [x, y] = projection([lon, lat]) ?? [0, 0]
          return (
            <text
              key={name}
              className="world-map__region"
              x={x}
              y={y}
              textAnchor="middle"
              visibility={placed.hiddenRegions[i] ? 'hidden' : undefined}
            >
              {name}
            </text>
          )
        })}
      </svg>
      {geographies.map(({ id, name }, i) => {
        const [x, y] = pins[i]
        const done = doneIds.includes(id)
        const offset = placed.offsets[i]
        return (
          <button
            key={id}
            type="button"
            className="world-map__pin"
            data-state={done ? 'done' : 'not-done'}
            data-open={id === openId || undefined}
            aria-label={done ? `${name} (done)` : name}
            style={{ left: `${(x / MAP_WIDTH) * 100}%`, top: `${(y / MAP_HEIGHT) * 100}%` }}
            onClick={() => onSelect(id)}
          >
            <span className="world-map__dot" aria-hidden="true">
              {done && (
                <svg className="world-map__check" viewBox="0 0 12 12">
                  <path d="M2.5 6.4 4.9 8.7 9.5 3.6" />
                </svg>
              )}
            </span>
            <span className="world-map__label" style={offset && { transform: `translate(${offset.dx}px, ${offset.dy}px)` }}>
              {name}
            </span>
          </button>
        )
      })}
    </div>
  )
}
