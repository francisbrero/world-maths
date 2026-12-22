import { geoGraticule10, geoNaturalEarth1 } from 'd3-geo'
import type { FeatureCollection } from 'geojson'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import land110m from 'world-atlas/land-110m.json'
import countries110m from 'world-atlas/countries-110m.json'
import ancientWorld from '../content/maps/ancient-world.json'
import earlyModernWorld from '../content/maps/early-modern-world.json'
import medievalWorld from '../content/maps/medieval-world.json'
import modernWorld from '../content/maps/modern-world.json'

// Base maps a level can name in its `map` field. Shapes are Natural Earth 1:110m
// (public domain) from the world-atlas package; labels are map data files in
// src/content/maps/.

export const MAP_WIDTH = 960
export const MAP_HEIGHT = 500

/** The projection every base map is drawn with, fitted to the map's viewBox. */
export const projection = geoNaturalEarth1().fitSize([MAP_WIDTH, MAP_HEIGHT], { type: 'Sphere' })

/** A place name printed on the map itself, e.g. a region as it was called in the era. */
export interface MapLabel {
  name: string
  lat: number
  lon: number
  /** Other places for the name, tried in order when a level's pins leave no room at the first. */
  alternatives?: { lat: number; lon: number }[]
}

export interface BaseMap {
  /**
   * Picks the look: `modern` draws country borders; the others draw the land
   * without borders, as parchment (`ancient`), vellum with red ink
   * (`medieval`) or an engraved sea chart (`early-modern`).
   */
  theme: 'modern' | 'ancient' | 'medieval' | 'early-modern'
  shapes: FeatureCollection
  labels: MapLabel[]
  /** Draw lines of latitude and longitude. */
  graticule: boolean
}

type Atlas<K extends string> = Topology<Record<K, GeometryCollection>>
const countries = countries110m as unknown as Atlas<'countries'>
const land = land110m as unknown as Atlas<'land'>
const landShapes = feature(land, land.objects.land)

const baseMaps: Record<string, BaseMap> = {
  'modern-world': {
    theme: 'modern',
    shapes: feature(countries, countries.objects.countries),
    labels: modernWorld.labels,
    graticule: false,
  },
  'ancient-world': {
    theme: 'ancient',
    shapes: landShapes,
    labels: ancientWorld.labels,
    graticule: true,
  },
  'medieval-world': {
    theme: 'medieval',
    shapes: landShapes,
    labels: medievalWorld.labels,
    graticule: false,
  },
  'early-modern-world': {
    theme: 'early-modern',
    shapes: landShapes,
    labels: earlyModernWorld.labels,
    graticule: true,
  },
}

export const graticule = geoGraticule10()

export function getBaseMap(mapId: string): BaseMap {
  const map = Object.hasOwn(baseMaps, mapId) ? baseMaps[mapId] : undefined
  if (!map) throw new Error(`Unknown base map "${mapId}"`)
  return map
}
