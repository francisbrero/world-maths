import { geoNaturalEarth1, type GeoProjection } from 'd3-geo'
import { MAP_HEIGHT, MAP_WIDTH, projection as world } from './maps'

/** How far a level's map may zoom in, in times the whole-world view. */
export const MAX_ZOOM = 8

/** Share of the map's width and of its height kept clear on each side of the outermost pins. */
const MARGIN = 0.15

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/**
 * The projection for one level: the world map zoomed and centred on the level's
 * places (lon, lat), with room around them, never past MAX_ZOOM and never
 * showing beyond the edges of the world map. No places: the whole world.
 */
export function frameProjection(places: readonly (readonly [lon: number, lat: number])[]): GeoProjection {
  const points = places.map(([lon, lat]) => world([lon, lat])).filter((p) => p !== null)
  if (points.length === 0) return world
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  // A single place, or places in a line, divide by 0: Infinity, capped at MAX_ZOOM.
  const zoom = clamp(Math.min((MAP_WIDTH * (1 - 2 * MARGIN)) / (x1 - x0), (MAP_HEIGHT * (1 - 2 * MARGIN)) / (y1 - y0)), 1, MAX_ZOOM)
  const halfWidth = MAP_WIDTH / 2 / zoom
  const halfHeight = MAP_HEIGHT / 2 / zoom
  const cx = clamp((x0 + x1) / 2, halfWidth, MAP_WIDTH - halfWidth)
  const cy = clamp((y0 + y1) / 2, halfHeight, MAP_HEIGHT - halfHeight)
  const [tx, ty] = world.translate()
  return geoNaturalEarth1()
    .scale(world.scale() * zoom)
    .translate([zoom * (tx - cx) + MAP_WIDTH / 2, zoom * (ty - cy) + MAP_HEIGHT / 2])
}
