import type { CSSProperties } from 'react'
import { textWidth } from './fit'
import { ScriptedText } from './Scripted'

export interface FormulaProps {
  text: string
  caption?: string
}

/** Unicode maths set large in Fraunces between two fine rules, with an optional caption under it. Superscripts and subscripts are raised and lowered in the same font. */
export function Formula({ text, caption }: FormulaProps) {
  // Type size in hundredths of the frame's width: as large as fits 84% of it on one line, at most
  // 11. Below 3.6 (13px on a phone) it wraps instead.
  const fit = Math.max(3.6, Math.min(11, 84 / textWidth(text)))
  return (
    <div className="visual__formula" style={{ '--fit': fit.toFixed(2) } as CSSProperties}>
      <svg className="visual__backdrop" viewBox="0 0 600 400" aria-hidden="true">
        <path className="visual__rule" d="M70 56 H530 M70 344 H530" />
        <path className="visual__diamond" d="M300 50 l6 6 l-6 6 l-6 -6 Z M300 338 l6 6 l-6 6 l-6 -6 Z" />
      </svg>
      <p className="visual__formula-text">
        <ScriptedText text={text} />
      </p>
      {caption && (
        <p className="visual__caption">
          <ScriptedText text={caption} />
        </p>
      )}
    </div>
  )
}
