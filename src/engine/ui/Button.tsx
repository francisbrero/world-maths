import type { ComponentPropsWithRef } from 'react'
import './Button.css'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  /**
   * primary: the one main action; secondary: an outlined alternative; ghost: a quiet text action;
   * danger: an action that destroys something, such as wiping progress.
   */
  variant?: ButtonVariant
  size?: ButtonSize
}

/**
 * A design-system button. `type` defaults to "button", so it never submits a form by accident.
 * A `ref` reaches the underlying <button>, e.g. to focus it.
 */
export function Button({ variant = 'primary', size = 'md', type = 'button', className, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={className ? `button ${className}` : 'button'}
      data-variant={variant}
      data-size={size}
    />
  )
}
