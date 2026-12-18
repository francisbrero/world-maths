import { geoPath } from 'd3-geo'
import { useMemo } from 'react'
import { getBaseMap, MAP_HEIGHT, MAP_WIDTH, projection } from './maps'
import type { Geography } from './types'
import './WorldMap.css'

export interface WorldMapProps {
  /** Id of the base map, from the level's `map` field. */
  mapId: string
  geographies: Pick<Geography, 'id' | 'name' | 'lat' | 'lon'>[]
  /** Ids of the geographies the player has completed. */
  doneIds?: readonly string[]
  onSelect: (geographyId: string) => void
}

const path = geoPath(projection)

/** A world map as SVG with one pin button per geography. */
export function WorldMap({ mapId, geographies, doneIds = [], onSelect }: WorldMapProps) {
  const countries = useMemo(() => getBaseMap(mapId).features.map((f) => path(f) ?? ''), [mapId])

  return (
    <div className="world-map">
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden="true">
        <path className="world-map__sphere" d={path({ type: 'Sphere' }) ?? ''} />
        {countries.map((d, i) => (
          <path key={i} className="world-map__country" d={d} />
        ))}
      </svg>
      {geographies.map(({ id, name, lat, lon }) => {
        const [x, y] = projection([lon, lat]) ?? [0, 0]
        const done = doneIds.includes(id)
        return (
          <button
            key={id}
            type="button"
            className="world-map__pin"
            data-state={done ? 'done' : 'not-done'}
            aria-label={done ? `${name} (done)` : name}
            style={{ left: `${(x / MAP_WIDTH) * 100}%`, top: `${(y / MAP_HEIGHT) * 100}%` }}
            onClick={() => onSelect(id)}
          >
            <span className="world-map__dot" aria-hidden="true">
              {done ? '✓' : ''}
            </span>
            <span className="world-map__label">{name}</span>
          </button>
        )
      })}
    </div>
  )
}
