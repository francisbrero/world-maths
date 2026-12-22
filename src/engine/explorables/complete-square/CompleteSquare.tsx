import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { Button } from '../../ui'
import type { ExplorableProps } from '../types'
import { completeSquare, formatNumber, squareSteps } from './math'
import { readCompleteSquareParams, type SquareStage } from './validate'
import './CompleteSquare.css'

const VIEW_W = 400
const PAD_L = 30
const PAD_T = 30
const PAD_R = 12
const PAD_B = 12
const CAPTION_H = 40

type Piece = 'half' | 'corner'
interface Drag {
  piece: Piece
  startX: number
  startY: number
  dx: number
  dy: number
}

/** Rough width of a label in SVG units, to hide labels that would not fit in their piece. */
function labelFits(text: string, width: number, height: number, size = 16): boolean {
  return text.length * size * 0.55 + 8 <= width && size + 6 <= height
}

/**
 * x² + bx = c solved by completing the square: the bx rectangle is split in two,
 * one half is moved under the x² square, and the missing (b/2)² corner completes it.
 */
function CompleteSquareWidget({ params, mode, onInteract }: ExplorableProps) {
  const { b, c, stage: figureStage, accent } = readCompleteSquareParams(params)
  const [stage, setStage] = useState<SquareStage>('start')
  const [drag, setDrag] = useState<Drag | null>(null)
  const interacted = useRef(false)
  const svgRef = useRef<SVGSVGElement>(null)

  const interactive = mode === 'interactive'
  const shown: SquareStage = interactive ? stage : figureStage
  const { x, half: h, corner } = completeSquare(b, c)
  const steps = squareSteps(b, c)
  const hText = formatNumber(h)

  // Layout, in content units (x and b/2) mapped to SVG units.
  const gap = h * 0.15
  const u = (VIEW_W - PAD_L - PAD_R) / (x + 2 * h + gap)
  const X = (v: number) => PAD_L + v * u
  const Y = (v: number) => PAD_T + v * u
  const drawH = PAD_T + (x + h + gap) * u + PAD_B
  const viewH = interactive ? drawH : drawH + CAPTION_H
  // A figure of the finished square needs no room for the tray: crop to the square and its side label.
  const finalCaption = `${steps.complete[1]}, so ${steps.complete[3]}`
  const viewW =
    !interactive && figureStage === 'complete'
      ? Math.min(VIEW_W, Math.max(X(x + h) + 64, finalCaption.length * 9 + 24))
      : VIEW_W
  const xs = x * u
  const hs = h * u

  const halfStart = { x: X(x + h), y: Y(0) }
  const cornerTray = { x: X(x + h + gap), y: Y(x + gap) }
  const dragOf = (piece: Piece) => (drag?.piece === piece ? drag : null)
  const halfDrag = dragOf('half')
  const cornerDrag = dragOf('corner')

  function touch() {
    if (interacted.current) return
    interacted.current = true
    onInteract?.()
  }

  function toSvg(e: ReactPointerEvent): { x: number; y: number } {
    const svg = svgRef.current
    const ctm = svg && typeof svg.getScreenCTM === 'function' ? svg.getScreenCTM() : null
    if (ctm) {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
      return { x: p.x, y: p.y }
    }
    const rect = svg?.getBoundingClientRect()
    const k = rect && rect.width ? VIEW_W / rect.width : 1
    return { x: (e.clientX - (rect?.left ?? 0)) * k, y: (e.clientY - (rect?.top ?? 0)) * k }
  }

  function canDrag(piece: Piece) {
    return interactive && ((piece === 'half' && stage === 'start') || (piece === 'corner' && stage === 'moved'))
  }

  const dragHandlers = (piece: Piece) =>
    canDrag(piece)
      ? {
          onPointerDown: (e: ReactPointerEvent<SVGGElement>) => {
            e.preventDefault()
            e.currentTarget.setPointerCapture?.(e.pointerId)
            const p = toSvg(e)
            touch()
            setDrag({ piece, startX: p.x, startY: p.y, dx: 0, dy: 0 })
          },
          onPointerMove: (e: ReactPointerEvent<SVGGElement>) => {
            if (!drag || drag.piece !== piece) return
            const p = toSvg(e)
            setDrag({ ...drag, dx: p.x - drag.startX, dy: p.y - drag.startY })
          },
          onPointerUp: () => {
            if (!drag || drag.piece !== piece) return
            if (piece === 'half') {
              const cx = halfStart.x + hs / 2 + drag.dx
              const cy = halfStart.y + xs / 2 + drag.dy
              if (Math.hypot(cx - X(x / 2), cy - Y(x + h / 2)) < Math.max(xs, hs) * 0.6) setStage('moved')
            } else {
              const cx = cornerTray.x + hs / 2 + drag.dx
              const cy = cornerTray.y + hs / 2 + drag.dy
              if (Math.hypot(cx - X(x + h / 2), cy - Y(x + h / 2)) < Math.max(hs, 40) * 0.75) setStage('complete')
            }
            setDrag(null)
          },
          onPointerCancel: () => setDrag(null),
        }
      : {}

  function advance() {
    touch()
    setDrag(null)
    setStage(stage === 'start' ? 'moved' : stage === 'moved' ? 'complete' : 'start')
  }

  // The second half: beside the first, under the drag, or turned a quarter and placed under the square.
  const halfTransform =
    shown === 'start'
      ? `translate(${halfStart.x + (halfDrag?.dx ?? 0)}px, ${halfStart.y + (halfDrag?.dy ?? 0)}px) rotate(0deg)`
      : `translate(${X(x)}px, ${Y(x)}px) rotate(90deg)`
  const halfCenter =
    shown === 'start'
      ? { x: halfStart.x + hs / 2 + (halfDrag?.dx ?? 0), y: halfStart.y + xs / 2 + (halfDrag?.dy ?? 0) }
      : { x: X(x / 2), y: Y(x + h / 2) }
  const cornerAt =
    shown === 'complete'
      ? { x: X(x), y: Y(x) }
      : { x: cornerTray.x + (cornerDrag?.dx ?? 0), y: cornerTray.y + (cornerDrag?.dy ?? 0) }

  const rectLabel = `${hText}x`
  const cornerLabel = formatNumber(corner, 4)
  const description =
    shown === 'start'
      ? `A square of side x and two rectangles of ${hText} by x beside it: ${steps.start}.`
      : shown === 'moved'
        ? `The second rectangle now lies under the square, leaving a ${hText} by ${hText} corner missing: ${steps.split}.`
        : `The ${hText} by ${hText} corner completes a square of side x + ${hText}: ${steps.complete[1]}, so ${steps.complete[3]}.`
  const caption =
    shown === 'start' ? steps.start : shown === 'moved' ? steps.split : finalCaption

  const svg = (
    <svg
      ref={svgRef}
      className="complete-square__svg"
      viewBox={interactive ? `0 0 ${viewW.toFixed(1)} ${viewH.toFixed(1)}` : frame32(viewW, viewH)}
      role="img"
      aria-label={description}
    >
      {/* Side labels */}
      <text className="complete-square__side" x={X(x / 2)} y={PAD_T - 10} textAnchor="middle">
        x
      </text>
      <text className="complete-square__side" x={X(x + h / 2)} y={PAD_T - 10} textAnchor="middle">
        {hText}
      </text>
      <text className="complete-square__side" x={PAD_L - 10} y={Y(x / 2)} textAnchor="end" dominantBaseline="middle">
        x
      </text>
      {shown !== 'start' && (
        <text className="complete-square__side" x={PAD_L - 10} y={Y(x + h / 2)} textAnchor="end" dominantBaseline="middle">
          {hText}
        </text>
      )}

      {/* The x² square and the first half, fixed */}
      <rect className="complete-square__square" x={X(0)} y={Y(0)} width={xs} height={xs} />
      {labelFits('x²', xs, xs) && (
        <text className="complete-square__area" x={X(x / 2)} y={Y(x / 2)} textAnchor="middle" dominantBaseline="middle">
          x²
        </text>
      )}
      <rect className="complete-square__half" x={X(x)} y={Y(0)} width={hs} height={xs} />
      {labelFits(rectLabel, hs, xs) && (
        <text className="complete-square__area" x={X(x + h / 2)} y={Y(x / 2)} textAnchor="middle" dominantBaseline="middle">
          {rectLabel}
        </text>
      )}

      {/* Where the second half goes, and the missing corner */}
      {shown === 'start' && (
        <rect className="complete-square__target" x={X(0)} y={Y(x)} width={xs} height={hs} />
      )}
      {shown === 'moved' && (
        <>
          <rect className="complete-square__target" x={X(x)} y={Y(x)} width={hs} height={hs} />
          <text className="complete-square__missing" x={X(x + h / 2)} y={Y(x + h / 2)} textAnchor="middle" dominantBaseline="middle">
            ?
          </text>
        </>
      )}
      {shown === 'complete' && (
        <>
          <rect className="complete-square__outline" x={X(0)} y={Y(0)} width={(x + h) * u} height={(x + h) * u} />
          <text
            className="complete-square__side complete-square__side--total"
            x={X(x + h) + 10}
            y={Y((x + h) / 2)}
            dominantBaseline="middle"
          >
            x + {hText}
          </text>
        </>
      )}

      {/* The second half, draggable while the game is at its start */}
      <g
        className="complete-square__piece complete-square__half"
        data-piece="half"
        data-dragging={halfDrag ? 'true' : undefined}
        data-draggable={canDrag('half') ? 'true' : undefined}
        style={{ transform: halfTransform }}
        {...dragHandlers('half')}
      >
        <rect x={0} y={0} width={hs} height={xs} />
      </g>
      {labelFits(rectLabel, shown === 'start' ? hs : xs, shown === 'start' ? xs : hs) && (
        <text
          className="complete-square__area complete-square__follow"
          style={{ transform: `translate(${halfCenter.x}px, ${halfCenter.y}px)` }}
          textAnchor="middle"
          dominantBaseline="middle"
        >
          {rectLabel}
        </text>
      )}

      {/* The corner, waiting in the tray once the half has moved */}
      {shown !== 'start' && (
        <>
          <g
            className="complete-square__piece complete-square__corner"
            data-piece="corner"
            data-dragging={cornerDrag ? 'true' : undefined}
            data-draggable={canDrag('corner') ? 'true' : undefined}
            style={{ transform: `translate(${cornerAt.x}px, ${cornerAt.y}px)` }}
            {...dragHandlers('corner')}
          >
            <rect x={0} y={0} width={hs} height={hs} />
          </g>
          {labelFits(cornerLabel, hs, hs) && (
            <text
              className="complete-square__area complete-square__area--corner complete-square__follow"
              style={{ transform: `translate(${cornerAt.x + hs / 2}px, ${cornerAt.y + hs / 2}px)` }}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {cornerLabel}
            </text>
          )}
        </>
      )}

      {!interactive && (
        <text className="complete-square__caption" x={viewW / 2} y={drawH + CAPTION_H / 2 + 4} textAnchor="middle">
          {caption}
        </text>
      )}
    </svg>
  )

  if (!interactive) {
    return (
      <div className="complete-square" data-mode="figure" data-accent={accent ? undefined : 'false'}>
        {svg}
      </div>
    )
  }

  const instruction =
    stage === 'start'
      ? 'Drag the second rectangle under the square.'
      : stage === 'moved'
        ? 'A corner is missing. Drag the small square into it.'
        : 'The square is complete.'
  const action =
    stage === 'start' ? 'Move the rectangle for me' : stage === 'moved' ? 'Fill the corner for me' : 'Start again'
  const announcement =
    stage === 'start'
      ? ''
      : stage === 'moved'
        ? `The rectangle is under the square. ${steps.split}. A ${hText} by ${hText} corner is missing.`
        : `The square is complete. ${steps.complete.join('. ')}.`

  return (
    <div className="complete-square" data-mode="interactive" data-stage={stage}>
      {svg}
      <div className="complete-square__working">
        {stage === 'complete' ? (
          <ol className="complete-square__steps">
            {steps.complete.map((line, i) => (
              <li key={line} data-answer={i === steps.complete.length - 1 ? 'true' : undefined}>
                {line}
              </li>
            ))}
          </ol>
        ) : (
          <p className="complete-square__equation">{stage === 'start' ? steps.start : steps.split}</p>
        )}
      </div>
      <div className="complete-square__controls">
        <p className="complete-square__instruction">{instruction}</p>
        <Button variant={stage === 'complete' ? 'secondary' : 'primary'} size="sm" onClick={advance}>
          {action}
        </Button>
      </div>
      <p className="complete-square__live" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}

/** A fresh widget whenever the params or the mode change, so no state outlives the params it came from. */
export function CompleteSquare(props: ExplorableProps) {
  return <CompleteSquareWidget key={`${props.mode}:${JSON.stringify(props.params)}`} {...props} />
}

/** A 3:2 viewBox with a w × h drawing (from the origin) centred in it, so a figure fills a 3:2 frame exactly. */
function frame32(w: number, h: number): string {
  const width = Math.max(w, h * 1.5)
  const height = width / 1.5
  return [(w - width) / 2, (h - height) / 2, width, height].map((n) => Number(n.toFixed(2))).join(' ')
}
