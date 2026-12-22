import { geoPath } from 'd3-geo'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { frameProjection } from './frame'
import { layoutMap, type Offset } from './labels'
import { getBaseMap, graticule, MAP_HEIGHT, MAP_WIDTH } from './maps'
import { pinSize, pinSpacing, spreadPins } from './spread'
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
  /** Called with the id of the pin pressed and the pin itself, so focus can go back to it later. */
  onSelect: (geographyId: string, pin: HTMLButtonElement) => void
}

/**
 * A world map as SVG, drawn from the named base map and framed on the
 * geographies, with one pin button per geography. Pins too close for their
 * dots to stay apart are nudged apart, just enough. Each pin's label is placed
 * beside its dot where it covers no other label or dot. A region name is
 * moved inside the frame when it would be cut by its edge, and moved to its
 * next place in the map file when its place is off the map, it would overlap
 * an earlier name, or it lies under a dot or under a label that can't avoid
 * it; with no place left, it is hidden.
 */
export function WorldMap({ mapId, geographies, doneIds = [], openId = null, onSelect }: WorldMapProps) {
  const baseMap = getBaseMap(mapId)
  const projection = useMemo(() => frameProjection(geographies.map(({ lon, lat }) => [lon, lat] as const)), [geographies])
  const path = useMemo(() => geoPath(projection), [projection])
  const shapes = useMemo(() => baseMap.shapes.features.map((f) => path(f) ?? ''), [baseMap, path])
  const pins = useMemo(() => geographies.map(({ lon, lat }) => projection([lon, lat]) ?? [0, 0]), [geographies, projection])
  const anchors = useMemo(() => baseMap.labels.map(({ lon, lat }) => projection([lon, lat]) ?? [0, 0]), [baseMap, projection])
  const others = useMemo(
    () => baseMap.labels.map(({ alternatives = [] }) => alternatives.map(({ lon, lat }) => projection([lon, lat]) ?? [0, 0])),
    [baseMap, projection],
  )

  const rootRef = useRef<HTMLDivElement>(null)
  // spots: where each pin's dot is drawn, in map units; its true spot unless
  // nudged apart. regions: each region name's shift from its place, or null
  // when it is hidden.
  const [placed, setPlaced] = useState<{ spots: [number, number][]; offsets: Offset[]; regions: (Offset | null)[] }>({
    spots: [],
    offsets: [],
    regions: [],
  })

  // Label sizes and the map's width are only known once drawn, and change
  // with the screen: measure, then place the labels in CSS pixels.
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const place = () => {
      const width = root.clientWidth
      if (!width) return
      const scale = width / MAP_WIDTH
      // Region names keep one CSS size at any map width: the SVG draws them
      // `scale` times their font size, so they are set 1 / scale times as big
      // (--map-unit in WorldMap.css). `size` is that font size in map units.
      root.style.setProperty('--map-unit', String(1 / scale))
      const size = parseFloat(getComputedStyle(root).getPropertyValue('--map-region-size')) / scale
      const buttons = [...root.querySelectorAll<HTMLElement>('.world-map__pin')]
      const dot = buttons[0]?.offsetWidth ?? 0
      const spots = spreadPins(
        pins.map(([x, y]) => ({ x: x * scale, y: y * scale })),
        pinSpacing(dot),
        width,
        MAP_HEIGHT * scale,
      )
      const labels = buttons.map((button, i) => {
        const label = button.querySelector<HTMLElement>('.world-map__label')
        return { ...spots[i], w: label?.offsetWidth ?? 0, h: label?.offsetHeight ?? 0 }
      })
      // Region names in map units, as drawn at their place: getBBox includes
      // any shift already applied, so it is taken off again. The browser may
      // not have applied the new font size yet, so each box is scaled from the
      // size it was drawn at to `size`, about its place.
      const texts = [...root.querySelectorAll<SVGTextElement>('.world-map__region')]
      const measured = texts.every((text) => typeof text.getBBox === 'function')
      const regions = measured
        ? texts.map((text, i) => {
            const [x, y] = anchors[i]
            const box = text.getBBox()
            const k = size / parseFloat(getComputedStyle(text).fontSize) || 1
            return {
              x,
              y,
              others: others[i].map(([ox, oy]) => ({ x: ox, y: oy })),
              box: {
                x: (box.x - Number(text.getAttribute('x'))) * k + x,
                y: (box.y - Number(text.getAttribute('y'))) * k + y,
                w: box.width * k,
                h: box.height * k,
              },
            }
          })
        : []
      // Labels and region names keep clear of the ring drawn round a dot too.
      setPlaced({
        spots: spots.map(({ x, y }) => [x / scale, y / scale]),
        ...layoutMap(labels, regions, MAP_WIDTH, MAP_HEIGHT, scale, pinSize(dot)),
      })
    }
    place()
    // Names measured before the web font has loaded have the fallback font's
    // widths: lay out again once it has.
    const fonts = typeof document.fonts?.addEventListener === 'function' ? document.fonts : undefined
    fonts?.addEventListener('loadingdone', place)
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(place)
    observer?.observe(root)
    return () => {
      fonts?.removeEventListener('loadingdone', place)
      observer?.disconnect()
    }
  }, [pins, anchors, others])

  return (
    <div ref={rootRef} className="world-map" data-map={mapId} data-theme={baseMap.theme}>
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden="true">
        <path className="world-map__sphere" d={path({ type: 'Sphere' }) ?? ''} />
        {baseMap.graticule && <path className="world-map__graticule" d={path(graticule) ?? ''} />}
        {shapes.map((d, i) => (
          <path key={i} className="world-map__shape" d={d} />
        ))}
        {baseMap.labels.map(({ name }, i) => {
          const [x, y] = anchors[i]
          const shift = placed.regions[i]
          return (
            <text
              key={name}
              className="world-map__region"
              x={x + (shift?.dx ?? 0)}
              y={y + (shift?.dy ?? 0)}
              textAnchor="middle"
              visibility={shift === null ? 'hidden' : undefined}
            >
              {name}
            </text>
          )
        })}
      </svg>
      {geographies.map(({ id, name }, i) => {
        const [x, y] = placed.spots[i] ?? pins[i]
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
            onClick={(event) => onSelect(id, event.currentTarget)}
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
