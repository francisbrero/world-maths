import { useId, useMemo, type ReactElement } from 'react'
import type { ArtifactStyle } from '../types'
import { letter, textWidth, type Box, type LetterOptions, type Row } from './fit'
import { seededRandom } from './random'

export interface ArtifactProps {
  style: ArtifactStyle
  title?: string
  lines: string[]
}

// Every drawing is 600 by 400 units, the visual's 3:2 frame.
const VIEW = '0 0 600 400'

/** Lines of lettering, one <text> per row. `tilt` turns each row a little, for a hand-written look. */
function Lettering({ rows, anchor, className, filter, tilt }: { rows: Row[]; anchor: 'start' | 'middle'; className: string; filter?: string; tilt?: number[] }) {
  return (
    <g className={className} textAnchor={anchor} filter={filter}>
      {rows.map((row, i) => (
        <text
          key={i}
          x={row.x}
          y={row.y}
          fontSize={row.size}
          data-role={row.role}
          transform={tilt?.[i] ? `rotate(${tilt[i].toFixed(2)} ${row.x} ${row.y})` : undefined}
        >
          {row.text}
        </text>
      ))}
    </g>
  )
}

const set = (props: ArtifactProps, box: Box, options: LetterOptions) => letter({ title: props.title, lines: props.lines }, box, options).rows

/** The seed of an artifact's random texture: the same artifact is drawn the same on every render. */
const seedOf = (props: ArtifactProps) => [props.style, props.title ?? '', ...props.lines].join('|')

/** A wobbly edge from (x0, y0) to (x1, y1), as path commands, for torn and hand-made edges. */
function ragged(rand: () => number, x0: number, y0: number, x1: number, y1: number, steps: number, amount: number): string {
  let d = ''
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    const edge = i === steps ? 0 : (rand() - 0.5) * 2 * amount
    // Offset across the edge's direction.
    const dx = x1 - x0
    const dy = y1 - y0
    const length = Math.hypot(dx, dy)
    d += ` L${(x0 + dx * t + (-dy / length) * edge).toFixed(1)} ${(y0 + dy * t + (dx / length) * edge).toFixed(1)}`
  }
  return d
}

/** A clay tablet: a pillow-shaped slab with rows of wedge marks and the text pressed in. */
function Tablet(props: ArtifactProps) {
  const seed = seedOf(props)
  const rows = set(props, { x: 122, y: 102, w: 356, h: 196 }, { maxSize: 34 })
  const { wedges, specks } = useMemo(() => {
    const rand = seededRandom(seed)
    const wedges: { x: number; y: number; angle: number; scale: number }[] = []
    for (const y of [78, 322]) {
      for (let x = 140; x <= 455; x += 15 + rand() * 9) {
        if (rand() < 0.18) continue
        const kind = rand()
        // Horizontal wedges, upright ones and the corner wedge, as on a real tablet.
        const angle = kind < 0.5 ? 0 : kind < 0.8 ? 90 : 225
        wedges.push({ x, y: y + (rand() - 0.5) * 6, angle, scale: 0.8 + rand() * 0.35 })
      }
    }
    const specks = Array.from({ length: 70 }, () => ({ x: 115 + rand() * 370, y: 62 + rand() * 276, r: 0.6 + rand() * 1.2 }))
    return { wedges, specks }
  }, [seed])
  const body = 'M130 50 Q300 38 470 50 Q502 53 505 84 Q514 200 505 316 Q502 347 470 350 Q300 362 130 350 Q98 347 95 316 Q86 200 95 84 Q98 53 130 50 Z'
  return (
    <svg viewBox={VIEW} aria-hidden="true">
      <path className="visual__shadow" d={body} transform="translate(4 6)" />
      <path className="visual__clay" d={body} />
      <path className="visual__clay-light" d={body} transform="translate(300 200) scale(0.94) translate(-300 -200)" />
      {specks.map((s, i) => (
        <circle key={i} className="visual__clay-speck" cx={s.x} cy={s.y} r={s.r} />
      ))}
      <path className="visual__clay-rule" d="M122 98 H478 M122 304 H478" />
      {wedges.map((w, i) => (
        <g key={i} className="visual__wedge" transform={`translate(${w.x.toFixed(1)} ${w.y.toFixed(1)}) rotate(${w.angle}) scale(${w.scale.toFixed(2)})`}>
          <path d="M-6 -5 L3 0 L-6 5 Z" />
          {w.angle !== 225 && <path className="visual__wedge-tail" d="M2 0 H12" />}
        </g>
      ))}
      <Lettering rows={rows} anchor="middle" className="visual__lettering visual__lettering--clay" />
    </svg>
  )
}

/** A papyrus sheet: torn sides, crossed reed fibres, the heading in red ink as in Egyptian papyri. */
function Papyrus(props: ArtifactProps) {
  const seed = seedOf(props)
  const rows = set(props, { x: 100, y: 90, w: 400, h: 220 }, { maxSize: 34 })
  const { sheet, fibres } = useMemo(() => {
    const rand = seededRandom(seed)
    const sheet = `M74 62${ragged(rand, 74, 62, 526, 62, 20, 1.5)}${ragged(rand, 526, 62, 526, 338, 24, 4)}${ragged(rand, 526, 338, 74, 338, 20, 1.5)}${ragged(rand, 74, 338, 74, 62, 24, 4)} Z`
    const fibres = [
      ...Array.from({ length: 64 }, () => {
        const y = 66 + rand() * 268
        const x0 = 80 + rand() * 60
        return { d: `M${x0.toFixed(1)} ${y.toFixed(1)} H${(x0 + 120 + rand() * 300).toFixed(1)}`, o: 0.25 + rand() * 0.45 }
      }),
      ...Array.from({ length: 22 }, () => {
        const x = 80 + rand() * 440
        return { d: `M${x.toFixed(1)} 66 V334`, o: 0.12 + rand() * 0.15 }
      }),
    ]
    return { sheet, fibres }
  }, [seed])
  return (
    <svg viewBox={VIEW} aria-hidden="true">
      <path className="visual__shadow" d={sheet} transform="translate(3 5)" />
      <path className="visual__papyrus" d={sheet} />
      {fibres.map((f, i) => (
        <path key={i} className="visual__fibre" d={f.d} strokeOpacity={f.o.toFixed(2)} />
      ))}
      <path className="visual__papyrus-join" d="M222 64 V336" />
      <path className="visual__papyrus-edge" d={sheet} />
      <Lettering rows={rows} anchor="middle" className="visual__lettering visual__lettering--ink visual__lettering--rubric" />
    </svg>
  )
}

/** A scroll: a sheet of vellum unrolled between two rollers on wooden rods. */
function Scroll(props: ArtifactProps) {
  const rows = set(props, { x: 112, y: 108, w: 376, h: 184 }, { maxSize: 34 })
  const roller = (x: number) => (
    <g className="visual__roller">
      <rect className="visual__rod" x={x + 12} y={52} width={10} height={296} rx={4} />
      <rect className="visual__roll" x={x} y={70} width={34} height={260} rx={6} />
      <path className="visual__roll-shade" d={`M${x + 8} 76 V324 M${x + 25} 76 V324`} />
      <ellipse className="visual__roll" cx={x + 17} cy={70} rx={17} ry={5} />
      <ellipse className="visual__roll-end" cx={x + 17} cy={70} rx={8} ry={2.4} />
    </g>
  )
  return (
    <svg viewBox={VIEW} aria-hidden="true">
      <path className="visual__shadow" d="M80 92 Q300 84 520 92 V316 Q300 308 80 316 Z" transform="translate(3 6)" />
      <path className="visual__vellum" d="M80 92 Q300 84 520 92 V316 Q300 308 80 316 Z" />
      <path className="visual__vellum-rule" d="M98 100 Q300 93 502 100 M98 308 Q300 301 502 308" />
      {roller(48)}
      {roller(518)}
      <Lettering rows={rows} anchor="middle" className="visual__lettering visual__lettering--ink visual__lettering--rubric" />
    </svg>
  )
}

/** A page of a codex: a bound book's leaf with ruled margins and a red heading. */
function Codex(props: ArtifactProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const rows = set(props, { x: 138, y: 82, w: 330, h: 238 }, { maxSize: 32 })
  return (
    <svg viewBox={VIEW} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-gutter`} x1="0" x2="1">
          <stop offset="0" className="visual__gutter-dark" />
          <stop offset="1" className="visual__gutter-clear" />
        </linearGradient>
      </defs>
      <rect className="visual__shadow" x={86} y={36} width={434} height={336} rx={8} transform="translate(3 5)" />
      <rect className="visual__binding" x={86} y={36} width={434} height={336} rx={8} />
      <rect className="visual__leaf" x={98} y={44} width={408} height={318} transform="translate(5 5)" />
      <rect className="visual__leaf" x={98} y={44} width={408} height={318} transform="translate(2.5 2.5)" />
      <rect className="visual__vellum visual__leaf" x={98} y={44} width={408} height={318} />
      <rect x={98} y={44} width={34} height={318} fill={`url(#${id}-gutter)`} />
      <path className="visual__margin-rule" d="M126 44 V362 M480 44 V362 M98 72 H506 M98 334 H506" />
      <Lettering rows={rows} anchor="middle" className="visual__lettering visual__lettering--ink visual__lettering--rubric" />
    </svg>
  )
}

/** A letter: a folded sheet of writing paper, a little askew, with a wax seal and hand-written lines. */
function Letter(props: ArtifactProps) {
  const seed = seedOf(props)
  const { rows } = letter({ title: props.title, lines: props.lines }, { x: 132, y: 64, w: 336, h: 248 }, {
    maxSize: 30,
    titleScale: 1.05,
    lineHeight: 1.5,
    align: 'start',
    valign: 'top',
  })
  const tilt = useMemo(() => {
    const rand = seededRandom(seed)
    return Array.from({ length: rows.length }, () => (rand() - 0.5) * 1.4)
  }, [seed, rows.length])
  return (
    <svg viewBox={VIEW} aria-hidden="true">
      <g transform="rotate(-2.5 300 200)">
        <rect className="visual__shadow" x={100} y={34} width={400} height={332} transform="translate(4 6)" />
        <rect className="visual__sheet" x={100} y={34} width={400} height={332} />
        <path className="visual__fold" d="M100 145 H500 M100 255 H500" />
        <path className="visual__fold-light" d="M100 146.5 H500 M100 256.5 H500" />
        <Lettering rows={rows} anchor="start" tilt={tilt} className="visual__lettering visual__lettering--hand" />
        <circle className="visual__seal" cx={464} cy={330} r={17} />
        <circle className="visual__seal-ring" cx={464} cy={330} r={10.5} />
      </g>
    </svg>
  )
}

/** A notebook page: spiral-bound, blue rules under each line of hand-writing, a red margin. */
function Notebook(props: ArtifactProps) {
  const seed = seedOf(props)
  const lineHeight = 1.5
  const texts = props.title ? [props.title, ...props.lines] : props.lines
  const { rows, size } = letter({ lines: texts }, { x: 172, y: 50, w: 312, h: 300 }, { maxSize: 28, lineHeight, align: 'start', valign: 'top' })
  const marked = rows.map((row, i) => (props.title && i === 0 ? { ...row, role: 'title' as const } : row))
  const tilt = useMemo(() => {
    const rand = seededRandom(seed)
    return Array.from({ length: rows.length }, () => (rand() - 0.5) * 1.2)
  }, [seed, rows.length])
  // A rule under every row, continued up and down the page at the same spacing.
  const step = size * lineHeight
  const first = rows[0].y + size * 0.08
  const rules: number[] = []
  for (let y = first - Math.floor((first - 44) / step) * step; y < 366; y += step) rules.push(y)
  const holes = Array.from({ length: 10 }, (_, i) => 50 + i * 33)
  return (
    <svg viewBox={VIEW} aria-hidden="true">
      <rect className="visual__shadow" x={96} y={26} width={404} height={348} rx={4} transform="translate(3 5)" />
      <rect className="visual__sheet" x={96} y={26} width={404} height={348} rx={4} />
      <path className="visual__notebook-rule" d={rules.map((y) => `M96 ${y.toFixed(1)} H500`).join(' ')} />
      <path className="visual__notebook-margin" d="M158 26 V374" />
      {holes.map((y) => (
        <g key={y}>
          <circle className="visual__hole" cx={116} cy={y} r={5} />
          <path className="visual__spiral" d={`M116 ${y} C 96 ${y + 2}, 84 ${y - 6}, 94 ${y - 12}`} />
        </g>
      ))}
      <Lettering rows={marked} anchor="start" tilt={tilt} className="visual__lettering visual__lettering--hand" />
    </svg>
  )
}

/** A blackboard in a wooden frame, with chalk lettering, eraser smudges, a chalk stick and an eraser on the tray. */
function Blackboard(props: ArtifactProps) {
  const seed = seedOf(props)
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const rows = set(props, { x: 92, y: 74, w: 416, h: 236 }, { maxSize: 36 })
  const smudges = useMemo(() => {
    const rand = seededRandom(seed)
    return Array.from({ length: 5 }, () => {
        const x = 90 + rand() * 360
        const y = 80 + rand() * 220
      return `M${x.toFixed(1)} ${y.toFixed(1)} q ${(30 + rand() * 40).toFixed(1)} ${(-10 - rand() * 14).toFixed(1)} ${(70 + rand() * 50).toFixed(1)} ${((rand() - 0.5) * 16).toFixed(1)}`
    })
  }, [seed])
  const title = rows.find((row) => row.role === 'title')
  const underline = title && Math.min(textWidth(title.text) * title.size, 416) / 2
  return (
    <svg viewBox={VIEW} aria-hidden="true">
      <defs>
        {/* Grainy, slightly broken strokes, like chalk on slate. */}
        <filter id={`${id}-chalk`} x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.05" result="grain" />
          <feComposite in="SourceGraphic" in2="grain" operator="in" result="grainy" />
          <feDisplacementMap in="grainy" in2="noise" scale="1.6" />
        </filter>
      </defs>
      <rect className="visual__shadow" x={46} y={32} width={508} height={314} rx={7} transform="translate(3 5)" />
      <rect className="visual__board-frame" x={46} y={32} width={508} height={314} rx={7} />
      <rect className="visual__board" x={60} y={46} width={480} height={286} rx={2} />
      <path className="visual__smudge" d={smudges.join(' ')} />
      <rect className="visual__board-tray" x={66} y={340} width={468} height={12} rx={3} />
      <rect className="visual__eraser" x={136} y={327} width={62} height={15} rx={3} />
      <rect className="visual__eraser-felt" x={136} y={337} width={62} height={5} rx={1.5} />
      <rect className="visual__chalk-stick" x={402} y={333} width={34} height={8} rx={3.5} />
      <g filter={`url(#${id}-chalk)`}>
        <Lettering rows={rows} anchor="middle" className="visual__lettering visual__lettering--chalk" />
        {title && underline && (
          <path className="visual__chalk-line" d={`M${300 - underline} ${title.y + title.size * 0.28} Q300 ${title.y + title.size * 0.36} ${300 + underline} ${title.y + title.size * 0.24}`} />
        )}
      </g>
    </svg>
  )
}

const STYLES: Record<ArtifactStyle, (props: ArtifactProps) => ReactElement> = {
  tablet: Tablet,
  papyrus: Papyrus,
  scroll: Scroll,
  codex: Codex,
  letter: Letter,
  notebook: Notebook,
  blackboard: Blackboard,
}

/** An object with writing on it, drawn in one of seven styles, its title and lines lettered inside. */
export function Artifact(props: ArtifactProps) {
  // Data that skipped validation (an unknown style, no lines) draws nothing, never a crash.
  const Drawing = Object.hasOwn(STYLES, props.style) ? STYLES[props.style] : undefined
  if (!Drawing || !Array.isArray(props.lines) || props.lines.length === 0) return null
  return <Drawing {...props} />
}
