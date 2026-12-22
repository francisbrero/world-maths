import { cleanup, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { IconButton } from './IconButton'

describe('IconButton', () => {
  afterEach(cleanup)

  it('is a button named by its label, not its icon, with the label as tooltip', () => {
    render(<IconButton label="Close">×</IconButton>)
    const button = screen.getByRole('button', { name: 'Close' })
    expect(button.getAttribute('title')).toBe('Close')
    expect(button.getAttribute('type')).toBe('button')
    expect(button.dataset.variant).toBe('ghost')
    expect(button.querySelector('[aria-hidden="true"]')?.textContent).toBe('×')
  })

  it('keeps a title of its own', () => {
    render(
      <IconButton label="Close the card" title="Close (Esc)">
        ×
      </IconButton>,
    )
    expect(screen.getByRole('button', { name: 'Close the card' }).getAttribute('title')).toBe('Close (Esc)')
  })

  it('passes its ref to the button element', () => {
    const ref = createRef<HTMLButtonElement>()
    render(
      <IconButton ref={ref} label="Menu">
        …
      </IconButton>,
    )
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Menu' }))
  })

  it('calls onClick when enabled, and not when disabled', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { rerender } = render(
      <IconButton label="Close" onClick={onClick}>
        ×
      </IconButton>,
    )
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(
      <IconButton label="Close" onClick={onClick} disabled>
        ×
      </IconButton>,
    )
    const button = screen.getByRole('button', { name: 'Close' }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    await user.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
