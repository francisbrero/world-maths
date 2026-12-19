import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Chip } from './Chip'

describe('Chip', () => {
  afterEach(cleanup)

  it('shows its text, neutral by default, and is not a control', () => {
    render(<Chip>c. 300 BC</Chip>)
    const chip = screen.getByText('c. 300 BC')
    expect(chip.dataset.tone).toBe('neutral')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('takes a tone, a role and an accessible label', () => {
    render(
      <Chip tone="success" role="status" aria-label="Location done">
        Done
      </Chip>,
    )
    const chip = screen.getByRole('status', { name: 'Location done' })
    expect(chip.dataset.tone).toBe('success')
    expect(chip.textContent).toBe('Done')
  })
})
