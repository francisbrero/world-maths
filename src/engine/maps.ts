import { geoNaturalEarth1 } from 'd3-geo'
import type { FeatureCollection } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import countries110m from 'world-atlas/countries-110m.json'

// Base maps a level can name in its `map` field. V1 adds more (#6).

export const MAP_WIDTH = 960
export const MAP_HEIGHT = 500

/** The projection every base map is drawn with, fitted to the map's viewBox. */
export const projection = geoNaturalEarth1().fitSize([MAP_WIDTH, MAP_HEIGHT], { type: 'Sphere' })

const modernWorld = countries110m as unknown as Topology<{ countries: GeometryCollection }>

const baseMaps: Record<string, FeatureCollection> = {
  'modern-world': feature(modernWorld, modernWorld.objects.countries),
}

export function getBaseMap(mapId: string): FeatureCollection {
  const map = baseMaps[mapId]
  if (!map) throw new Error(`Unknown base map "${mapId}"`)
  return map
}
