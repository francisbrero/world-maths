import type { ReactNode } from 'react'
import { Button, type ButtonProps } from './Button'
import './IconButton.css'

export type IconButtonProps = Omit<ButtonProps, 'children' | 'aria-label'> & {
  /** The accessible name, and the tooltip unless `title` is given. Required: the icon alone says nothing to a screen reader. */
  label: string
  /** The icon: a glyph or an inline SVG. Hidden from assistive technology. */
  children: ReactNode
}

/** A square button that shows only an icon. */
export function IconButton({ label, children, variant = 'ghost', title = label, className, ...rest }: IconButtonProps) {
  return (
    <Button
      {...rest}
      variant={variant}
      aria-label={label}
      title={title}
      className={className ? `icon-button ${className}` : 'icon-button'}
    >
      <span className="icon-button__icon" aria-hidden="true">
        {children}
      </span>
    </Button>
  )
}
