import type { HTMLAttributes } from 'react'
import './Chip.css'

export type ChipTone = 'neutral' | 'accent' | 'success' | 'danger'

export type ChipProps = HTMLAttributes<HTMLSpanElement> & {
  /** neutral for dates and facts; accent, success and danger for status. */
  tone?: ChipTone
}

/** A small label for a date or a status. Not interactive: use Button for an action. */
export function Chip({ tone = 'neutral', className, ...rest }: ChipProps) {
  return <span {...rest} className={className ? `chip ${className}` : 'chip'} data-tone={tone} />
}
