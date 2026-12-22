import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { useMemo } from 'react'
import { textWidth } from './fit'
import { getBaseMap, graticule, projection as world } from '../maps'
// The base maps' theme colours.
import '../WorldMap.css'

/** The place a map inset shows: its level's base map and where it is. */
export interface VisualPlace {
  /** The level's `map` field. */
  mapId: string
  lat: number
  lon: number
  /** Printed beside the dot. */
  name?: string
}

const W = 600
const H = 400
/** How far the inset zooms in, in times the whole-world view. A level's map zooms 8 times at most. */
export const INSET_ZOOM = 6
const REGION_SIZE = 16
const PLACE_SIZE = 22

/**
 * This place zoomed in on its era's base map, drawn in the era's map theme:
 * the land round it, the era's region names that fit, a dot for the place
 * and its name, a compass rose and a double rule like an atlas inset.
 */
export function MapInset(place: VisualPlace) {
  // A map id that skipped validation draws nothing, never a crash.
  const known = (() => {
    try {
      getBaseMap(place.mapId)
      return true
    } catch {
      return false
    }
  })()
  return known ? <Inset {...place} /> : null
}

function Inset({ mapId, lat, lon, name }: VisualPlace) {
  const baseMap = getBaseMap(mapId)
  const drawing = useMemo(() => {
    // Centre the world map on the place, zoomed in, as frame.ts frames a level.
    const [px, py] = world([lon, lat]) ?? [0, 0]
    const [tx, ty] = world.translate()
    const projection = geoNaturalEarth1()
      .scale(world.scale() * INSET_ZOOM)
      .translate([INSET_ZOOM * (tx - px) + W / 2, INSET_ZOOM * (ty - py) + H / 2])
      .clipExtent([
        [0, 0],
        [W, H],
      ])
    const path = geoPath(projection)
    // The place's name right of the dot, smaller when it would run past the inset's rules.
    const nameWidth = name ? textWidth(name) * 1.05 : 0
    const placeSize = Math.min(PLACE_SIZE, (W / 2 - 24 - 30) / (nameWidth || 1))
    // Region names inside the inset, clear of the dot, its name and each other.
    const taken = [{ x: W / 2 - 24, y: H / 2 - 24, w: 48 + nameWidth * placeSize, h: 48 }]
    const regions: { name: string; x: number; y: number }[] = []
    for (const region of baseMap.labels) {
      const point = projection([region.lon, region.lat])
      if (!point) continue
      const [x, y] = point
      // Georgia's italic capitals run wider than Fraunces.
      const w = (textWidth(region.name.toUpperCase()) * 1.15 + 0.06 * region.name.length) * REGION_SIZE
      const box = { x: x - w / 2 - 6, y: y - REGION_SIZE - 4, w: w + 12, h: REGION_SIZE + 10 }
      const inside = box.x > 24 && box.x + box.w < W - 24 && box.y > 24 && box.y + box.h < H - 24
      const clear = taken.every((t) => box.x > t.x + t.w || t.x > box.x + box.w || box.y > t.y + t.h || t.y > box.y + box.h)
      if (inside && clear) {
        regions.push({ name: region.name, x, y })
        taken.push(box)
      }
    }
    return {
      sphere: path({ type: 'Sphere' }) ?? '',
      graticule: baseMap.graticule ? (path(graticule) ?? '') : '',
      land: baseMap.shapes.features.map((f) => path(f) ?? '').join(' '),
      regions,
      placeSize,
    }
  }, [baseMap, lat, lon, name])

  return (
    <svg className="visual__map" data-theme={baseMap.theme} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <rect className="visual__map-sea" width={W} height={H} />
      <path className="visual__map-sphere" d={drawing.sphere} />
      {drawing.graticule && <path className="visual__map-graticule" d={drawing.graticule} />}
      <path className="visual__map-land" d={drawing.land} />
      {drawing.regions.map((region) => (
        <text key={region.name} className="visual__map-region" x={region.x} y={region.y} fontSize={REGION_SIZE} textAnchor="middle">
          {region.name}
        </text>
      ))}
      <circle className="visual__map-halo" cx={W / 2} cy={H / 2} r={24} />
      <circle className="visual__map-ring" cx={W / 2} cy={H / 2} r={13} />
      <circle className="visual__map-dot" cx={W / 2} cy={H / 2} r={8} />
      {name && (
        <text className="visual__map-place" x={W / 2 + 24} y={H / 2 + drawing.placeSize * 0.32} fontSize={drawing.placeSize.toFixed(1)}>
          {name}
        </text>
      )}
      <g className="visual__compass" transform="translate(546 66)">
        <circle r={20} />
        <path d="M0 -26 L5 0 L0 26 L-5 0 Z M-26 0 L0 5 L26 0 L0 -5 Z" />
        <path className="visual__compass-north" d="M0 -26 L5 0 L-5 0 Z" />
        <text y={-31} fontSize={16} textAnchor="middle">
          N
        </text>
      </g>
      <rect className="visual__map-rule" x={8} y={8} width={W - 16} height={H - 16} />
      <rect className="visual__map-rule visual__map-rule--fine" x={14} y={14} width={W - 28} height={H - 28} />
    </svg>
  )
}
