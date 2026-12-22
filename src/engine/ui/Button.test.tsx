import { cleanup, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  afterEach(cleanup)

  it('is a button named by its text, of type button, primary and medium by default', () => {
    render(<Button>Take the challenge</Button>)
    const button = screen.getByRole('button', { name: 'Take the challenge' })
    expect(button.getAttribute('type')).toBe('button')
    expect(button.dataset.variant).toBe('primary')
    expect(button.dataset.size).toBe('md')
  })

  it('takes a variant, a size and an extra class name', () => {
    render(
      <Button variant="ghost" size="sm" className="app__reset">
        Reset
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Reset' })
    expect(button.dataset.variant).toBe('ghost')
    expect(button.dataset.size).toBe('sm')
    expect(button.className).toBe('button app__reset')
  })

  it('has a danger variant for destructive actions', () => {
    render(<Button variant="danger">Reset</Button>)
    expect(screen.getByRole('button', { name: 'Reset' }).dataset.variant).toBe('danger')
  })

  it('passes its ref to the button element', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<Button ref={ref}>Cancel</Button>)
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Cancel' }))
    ref.current?.focus()
    expect(document.activeElement).toBe(ref.current)
  })

  it('calls onClick when enabled, and not when disabled', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { rerender } = render(<Button onClick={onClick}>Go</Button>)
    await user.click(screen.getByRole('button', { name: 'Go' }))
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(
      <Button onClick={onClick} disabled>
        Go
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Go' }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    await user.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
