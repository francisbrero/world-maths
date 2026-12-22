import { apply, labelStep, signed, tickLabels, type Step } from './signed'

const WIDTH = 320
export const LINE_HEIGHT = 122
const LEFT = 20
const RIGHT = 300
const LINE_Y = 82
const TOKEN_Y = 63
const HOP_Y = 46
/** In a figure with a caption: the caption's baseline, and the room left under the line. */
const CAPTION_Y = 50
const FIGURE_FOOT = 22
/** The number line: unit tokens from zero to the value (fortunes right, debts left), the value marked, and the last hop. */
export function NumberLine({
  range: [min, max],
  value,
  hop,
  hopKey,
  figure = false,
  caption,
}: {
  range: [number, number]
  value: number
  hop: Step | null
  /** Changes on every new hop, so its arrow draws again. */
  hopKey?: number
  /** Draw it 3:2, the shape of the figure frame, with the line centred in it. */
  figure?: boolean
  /** A figure's sum, written over the line: the hop alone doesn't say what was multiplied. */
  caption?: string
}) {
  const unit = (RIGHT - LEFT) / (max - min)
  const x = (v: number) => LEFT + (v - min) * unit
  const r = Math.min(unit * 0.42, 9)
  const every = labelStep(min, max)
  const ticks = Array.from({ length: max - min + 1 }, (_, i) => min + i)
  const tokens = Array.from({ length: Math.abs(value) }, (_, i) => (value > 0 ? i + 1 : -(i + 1)))

  let arc = null
  if (hop) {
    const from = x(hop.start)
    const to = x(apply(hop.start, hop.operation, hop.amount))
    if (from !== to) {
      const lift = Math.min(34, 10 + Math.abs(to - from) * 0.22)
      const control = { x: (from + to) / 2, y: HOP_Y - lift * 2 }
      const angle = (Math.atan2(HOP_Y - control.y, to - control.x) * 180) / Math.PI
      arc = (
        <g key={hopKey} className="signed-numbers__hop">
          <circle className="signed-numbers__hop-start" cx={from} cy={HOP_Y} r="2.6" />
          <path d={`M ${from} ${HOP_Y} Q ${control.x} ${control.y} ${to} ${HOP_Y}`} pathLength={1} />
          <path className="signed-numbers__hop-head" d="M 0 0 L -7 -4 L -7 4 Z" transform={`translate(${to} ${HOP_Y}) rotate(${angle})`} />
        </g>
      )
    }
  }

  const content = (
    <>
      {arc}
      {tokens.map((position) => (
        <g
          key={position}
          className="signed-numbers__token"
          data-kind={position > 0 ? 'fortune' : 'debt'}
          transform={`translate(${x(position - Math.sign(position) / 2)} ${TOKEN_Y})`}
        >
          <circle r={r} />
          {r >= 4.5 && <path d={position > 0 ? `M ${-r / 2} 0 H ${r / 2} M 0 ${-r / 2} V ${r / 2}` : `M ${-r / 2} 0 H ${r / 2}`} />}
        </g>
      ))}
      <line className="signed-numbers__line" x1={LEFT - 8} y1={LINE_Y} x2={RIGHT + 8} y2={LINE_Y} />
      {ticks.map((tick) => (
        <line
          key={tick}
          className="signed-numbers__tick"
          data-zero={tick === 0 ? 'true' : undefined}
          x1={x(tick)}
          x2={x(tick)}
          y1={LINE_Y - (tick === 0 ? 7 : 4)}
          y2={LINE_Y + (tick === 0 ? 7 : 4)}
        />
      ))}
      {tickLabels(min, max, every, unit, value).map((tick) => (
          <text key={tick} className="signed-numbers__label" data-zero={tick === 0 ? 'true' : undefined} x={x(tick)} y={LINE_Y + 17}>
            {signed(tick)}
          </text>
        ))}
      <g className="signed-numbers__marker" style={{ transform: `translateX(${x(value)}px)` }}>
        <circle cx="0" cy={LINE_Y} r="4.6" />
        <text x="0" y={LINE_Y + 17}>
          {signed(value)}
        </text>
      </g>
      <text className="signed-numbers__side" x={LEFT - 8} y={LINE_HEIGHT - 4} textAnchor="start">
        ← debts
      </text>
      <text className="signed-numbers__side" x={RIGHT + 8} y={LINE_HEIGHT - 4} textAnchor="end">
        fortunes →
      </text>
    </>
  )
  if (figure) {
    const height = (WIDTH * 2) / 3
    return (
      <svg className="signed-numbers__svg" viewBox={`0 0 ${WIDTH} ${height}`} aria-hidden="true">
        {caption && (
          <text className="signed-numbers__caption" x={WIDTH / 2} y={CAPTION_Y}>
            {caption}
          </text>
        )}
        <svg
          y={caption ? height - LINE_HEIGHT - FIGURE_FOOT : 0}
          width={WIDTH}
          height={caption ? LINE_HEIGHT : height}
          viewBox={`0 0 ${WIDTH} ${LINE_HEIGHT}`}
        >
          {content}
        </svg>
      </svg>
    )
  }
  return (
    <svg className="signed-numbers__svg" viewBox={`0 0 ${WIDTH} ${LINE_HEIGHT}`} aria-hidden="true">
      {content}
    </svg>
  )
}
