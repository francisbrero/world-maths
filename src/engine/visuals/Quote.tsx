import type { CSSProperties } from 'react'
import { ScriptedText } from './Scripted'

export interface QuoteProps {
  text: string
  by?: string
}

/** A pull quote: a large terracotta quotation mark, the words in Fraunces, and who said them. */
export function Quote({ text, by }: QuoteProps) {
  // Type size in hundredths of the frame's width: smaller for a longer quote, so it fills the frame.
  // The attribution's lines take room too: count them as about half as many characters of quote.
  const length = text.length + (by ? 30 + by.length / 2 : 0)
  const fit = Math.max(3.4, Math.min(6, Math.sqrt(4200 / length)))
  return (
    <div className="visual__quote" style={{ '--fit': fit.toFixed(2) } as CSSProperties}>
      <span className="visual__quote-mark" aria-hidden="true">
        “
      </span>
      <p className="visual__quote-text">
        <ScriptedText text={text} />
      </p>
      {by && (
        <p className="visual__quote-by">
          <ScriptedText text={by} />
        </p>
      )}
    </div>
  )
}
