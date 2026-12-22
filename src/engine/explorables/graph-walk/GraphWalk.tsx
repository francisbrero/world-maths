import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from '../../ui'
import { Placeholder } from '../Placeholder'
import type { ExplorableProps } from '../types'
import {
  EMPTY_WALK,
  availableEdges,
  cross,
  currentNode,
  degrees,
  undo,
  walkStatus,
  type GraphWalkParams,
  type Walk,
} from './graph'
import { KonigsbergBackdrop } from './KonigsbergBackdrop'
import { HEIGHT, edgeShapes, point } from './layout'
import { validateGraphWalk } from './validate'
import './GraphWalk.css'

/** Enter and Space act on the focused edge or node, as on a button. */
const activates = (event: KeyboardEvent) => {
  if (event.key !== 'Enter' && event.key !== ' ') return false
  event.preventDefault()
  return true
}

export function GraphWalk({ params, mode, onInteract }: ExplorableProps) {
  const error = validateGraphWalk(params)
  if (error) return <Placeholder params={params} mode={mode} />
  return <GraphWalkView params={params as unknown as GraphWalkParams} mode={mode} onInteract={onInteract} />
}

function GraphWalkView({
  params,
  mode,
  onInteract,
}: {
  params: GraphWalkParams
  mode: ExplorableProps['mode']
  onInteract?: () => void
}) {
  const { nodes, edges, backdrop } = params
  const interactive = mode === 'interactive'
  const showDegrees = params.showDegrees ?? interactive
  const [walk, setWalk] = useState<Walk>(EMPTY_WALK)
  const rootRef = useRef<HTMLDivElement>(null)
  const interacted = useRef(false)
  const refocus = useRef(false)

  const shapes = edgeShapes(nodes, edges)
  const degree = degrees(nodes, edges)
  const at = interactive ? currentNode(edges, walk) : null
  const atNode = nodes.find((node) => node.id === at)
  const atPoint = atNode ? point(atNode) : { x: 0, y: 0 }
  const available = new Set(interactive ? availableEdges(edges, walk) : [])
  const status = walkStatus(edges, walk)
  const name = (id: string | null) => {
    const node = nodes.find((n) => n.id === id)
    return node?.label ?? node?.id ?? ''
  }
  const bridges = backdrop === 'konigsberg'
  const noun = (count: number) => (bridges ? (count === 1 ? 'bridge' : 'bridges') : count === 1 ? 'line' : 'lines')

  // Which end each crossed edge was entered from, so its stroke draws in the walking direction.
  const enteredFrom = new Map<number, string>()
  {
    let here = walk.start
    for (const index of walk.crossed) {
      enteredFrom.set(index, here as string)
      const [from, to] = edges[index]
      here = here === from ? to : from
    }
  }

  const touch = () => {
    if (!interacted.current) {
      interacted.current = true
      onInteract?.()
    }
  }

  const update = (next: Walk, fromKeyboard: boolean) => {
    touch()
    // Undo and Start again disable themselves on an unstarted walk: move focus on then too.
    refocus.current = fromKeyboard || (next.start === null && walk.start !== null)
    setWalk(next)
  }

  // After a keyboard move, keep focus on something that can still act.
  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    const root = rootRef.current
    const target =
      root?.querySelector<SVGElement>('.graph-walk__edge[data-state="available"]') ??
      root?.querySelector<SVGElement>('.graph-walk__node[role="button"]') ??
      root?.querySelector<HTMLElement>('.graph-walk__undo')
    target?.focus()
  }, [walk])

  const message = (() => {
    const left = edges.length - walk.crossed.length
    switch (status) {
      case 'unstarted':
        return 'Pick a starting point.'
      case 'walking':
        return `At ${name(at)}. ${walk.crossed.length} of ${edges.length} ${noun(edges.length)} crossed.`
      case 'stuck':
        return `Stuck at ${name(at)}: no uncrossed ${noun(1)} here, ${left} ${noun(left)} left.`
      case 'done':
        return `Every ${noun(1)} crossed exactly once, ending at ${name(at)}.`
    }
  })()

  const svg = (
    <svg
      className="graph-walk__svg"
      viewBox={`0 0 100 ${HEIGHT}`}
      role={interactive ? 'group' : undefined}
      aria-label={interactive ? (bridges ? 'Map of the bridges' : 'Graph') : undefined}
      aria-hidden={interactive ? undefined : true}
    >
      {bridges ? <KonigsbergBackdrop /> : <rect className="graph-walk__paper" x="0.5" y="0.5" width="99" height={HEIGHT - 1} rx="2" />}
      <g className="graph-walk__edges">
        {edges.map(([from, to], index) => {
          const shape = shapes[index]
          const order = walk.crossed.indexOf(index)
          const isAvailable = available.has(index)
          const state = order >= 0 ? 'crossed' : isAvailable ? 'available' : walk.start !== null ? 'blocked' : 'idle'
          const other = at === from ? to : from
          const label = isAvailable
            ? `Cross ${noun(1)} ${index + 1} to ${name(other)}`
            : `${bridges ? 'Bridge' : 'Line'} ${index + 1}, ${name(from)} to ${name(to)}${order >= 0 ? ', crossed' : ''}`
          const act = (fromKeyboard: boolean) => update(cross(edges, walk, index), fromKeyboard)
          return (
            <g
              key={index}
              className="graph-walk__edge"
              data-state={interactive ? state : 'idle'}
              data-reverse={enteredFrom.has(index) && enteredFrom.get(index) !== shape.drawnFrom ? 'true' : undefined}
              {...(interactive && {
                role: 'button',
                tabIndex: isAvailable ? 0 : -1,
                'aria-label': label,
                'aria-disabled': !isAvailable,
                onClick: isAvailable ? () => act(false) : undefined,
                onKeyDown: isAvailable ? (event: KeyboardEvent) => activates(event) && act(true) : undefined,
              })}
            >
              {interactive && <path className="graph-walk__edge-hit" d={shape.d} />}
              {interactive && <path className="graph-walk__edge-focus" d={shape.d} />}
              <path className="graph-walk__edge-line" d={shape.d} pathLength={1} />
              {order >= 0 && (
                <g className="graph-walk__order" aria-hidden="true">
                  <circle cx={shape.mid.x} cy={shape.mid.y} r="2.3" />
                  <text x={shape.mid.x} y={shape.mid.y}>
                    {order + 1}
                  </text>
                </g>
              )}
            </g>
          )
        })}
      </g>
      {at !== null && (
        <g className="graph-walk__walker" style={{ transform: `translate(${atPoint.x}px, ${atPoint.y}px)` }} aria-hidden="true">
          <circle r="4.4" />
        </g>
      )}
      <g className="graph-walk__nodes">
        {nodes.map((node) => {
          const { x, y } = point(node)
          const canStart = interactive && status === 'unstarted'
          const deg = degree.get(node.id) ?? 0
          const side = node.labelSide ?? (node.y < 50 ? 'above' : 'below')
          const labelAt = {
            above: { x, y: y - 4.6, anchor: 'middle' },
            below: { x, y: y + 7, anchor: 'middle' },
            left: { x: x - 4.2, y: y + 1.3, anchor: 'end' },
            right: { x: x + 4.2, y: y + 1.3, anchor: 'start' },
          }[side] as { x: number; y: number; anchor: 'middle' | 'start' | 'end' }
          // The badge sits on a corner the label doesn't use.
          const badge = { x: side === 'right' ? x - 3.8 : x + 3.8, y: side === 'above' ? y + 3.8 : y - 3.8 }
          return (
            <g
              key={node.id}
              className="graph-walk__node"
              data-current={node.id === at ? 'true' : undefined}
              {...(canStart && {
                role: 'button',
                tabIndex: 0,
                'aria-label': `Start at ${name(node.id)}`,
                onClick: () => update({ start: node.id, crossed: [] }, false),
                onKeyDown: (event: KeyboardEvent) => activates(event) && update({ start: node.id, crossed: [] }, true),
              })}
            >
              {canStart && <circle className="graph-walk__node-hit" cx={x} cy={y} r="6" />}
              {canStart && <circle className="graph-walk__node-focus" cx={x} cy={y} r="4.4" />}
              <circle className="graph-walk__node-dot" cx={x} cy={y} r="2.4" />
              {node.label && (
                <text className="graph-walk__label" x={labelAt.x} y={labelAt.y} textAnchor={labelAt.anchor} aria-hidden="true">
                  {node.label}
                </text>
              )}
              {showDegrees && (
                <g className="graph-walk__degree" data-odd={deg % 2 === 1 ? 'true' : undefined} aria-hidden="true">
                  <circle cx={badge.x} cy={badge.y} r="2.6" />
                  <text x={badge.x} y={badge.y}>
                    {deg}
                  </text>
                </g>
              )}
            </g>
          )
        })}
      </g>
    </svg>
  )

  if (!interactive) {
    return (
      <div className="graph-walk" data-mode="figure">
        {svg}
      </div>
    )
  }

  const odd = nodes.filter((node) => (degree.get(node.id) ?? 0) % 2 === 1).length
  return (
    <div className="graph-walk" data-mode="interactive" ref={rootRef}>
      {svg}
      <p className="graph-walk__status" data-status={status} aria-live="polite">
        {message}
      </p>
      {showDegrees && (
        <p className="graph-walk__legend">
          Each badge counts the {noun(2)} at that point. Points with an odd count: {odd}.
        </p>
      )}
      <div className="graph-walk__controls">
        <Button
          variant="secondary"
          size="sm"
          className="graph-walk__undo"
          disabled={status === 'unstarted'}
          onClick={() => update(undo(walk), false)}
        >
          Undo
        </Button>
        <Button variant="ghost" size="sm" disabled={status === 'unstarted'} onClick={() => update(EMPTY_WALK, false)}>
          Start again
        </Button>
      </div>
    </div>
  )
}
