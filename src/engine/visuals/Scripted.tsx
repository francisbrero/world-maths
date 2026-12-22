import { Fragment } from 'react'
import { SCRIPT_LOWER, SCRIPT_RAISE, SCRIPT_SCALE, scriptRuns } from './scripts'

/** HTML text with its superscripts and subscripts raised and lowered in the text's own font (Visual.css). */
export function ScriptedText({ text }: { text: string }) {
  return (
    <>
      {scriptRuns(text).map((run, i) =>
        run.shift === 'base' ? (
          <Fragment key={i}>{run.text}</Fragment>
        ) : (
          <span key={i} className={`visual__script visual__script--${run.shift}`}>
            {run.text}
          </span>
        ),
      )}
    </>
  )
}

/**
 * The contents of an SVG <text> at `size`: superscripts and subscripts as
 * smaller <tspan>s moved up or down with `dy` (which every browser supports,
 * unlike baseline-shift), and back to the baseline after.
 */
export function ScriptedTspans({ text, size }: { text: string; size: number }) {
  const runs = scriptRuns(text)
  if (runs.every((run) => run.shift === 'base')) return <>{text}</>
  // Each run's baseline offset; a run's dy moves from the run before it to its own.
  const offsets = runs.map((run) => (run.shift === 'super' ? -SCRIPT_RAISE * size : run.shift === 'sub' ? SCRIPT_LOWER * size : 0))
  return (
    <>
      {runs.map((run, i) => {
        const dy = offsets[i] - (i > 0 ? offsets[i - 1] : 0)
        return (
          <tspan key={i} dy={dy ? +dy.toFixed(2) : undefined} fontSize={run.shift === 'base' ? undefined : +(size * SCRIPT_SCALE).toFixed(2)} data-shift={run.shift === 'base' ? undefined : run.shift}>
            {run.text}
          </tspan>
        )
      })}
    </>
  )
}
