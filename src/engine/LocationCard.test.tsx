import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LocationCard } from './LocationCard'
import type { Geography } from './types'

const geography: Geography = {
  id: 'geo-a',
  name: 'Geo A',
  lat: 0,
  lon: 0,
  card: { title: 'Card A', date: 'Date A', history: ['Paragraph one', 'Paragraph two'] },
  questions: [
    { id: 'q-a', prompt: 'Prompt A', options: ['x', 'y', 'z', 'pass'], answerIndex: 2 },
    { id: 'q-b', prompt: 'Prompt B', options: ['other'], answerIndex: 0 },
  ],
}

const renderCard = () => {
  const onComplete = vi.fn()
  const onClose = vi.fn()
  render(<LocationCard geography={geography} onComplete={onComplete} onClose={onClose} />)
  return { onComplete, onClose, user: userEvent.setup() }
}

afterEach(cleanup)

describe('LocationCard', () => {
  it('shows the card and one button per option', () => {
    renderCard()
    expect(screen.getByRole('dialog', { name: 'Card A' })).toBeTruthy()
    expect(screen.getByText('Date A')).toBeTruthy()
    expect(screen.getByText('Paragraph one')).toBeTruthy()
    expect(screen.getByText('Paragraph two')).toBeTruthy()
    expect(screen.getByText('Prompt A')).toBeTruthy()
    expect(screen.queryByText('Prompt B')).toBeNull()
    expect(screen.queryByRole('button', { name: 'other' })).toBeNull()
    for (const option of ['x', 'y', 'z', 'pass']) {
      expect(screen.getByRole('button', { name: option })).toBeTruthy()
    }
  })

  it('shows feedback on a wrong pick and allows another pick', async () => {
    const { onComplete, user } = renderCard()
    await user.click(screen.getByRole('button', { name: 'pass' }))
    expect(screen.getByRole('status').textContent).toBe('Not quite, try again.')
    expect(onComplete).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'z' }))
    expect(onComplete).toHaveBeenCalledWith('geo-a')
  })

  it('calls onComplete once on the right pick and locks the options', async () => {
    const { onComplete, user } = renderCard()
    const right = screen.getByRole('button', { name: 'z' })
    await user.click(right)
    await user.click(right)
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(onComplete).toHaveBeenCalledWith('geo-a')
    expect(screen.getByRole('status').textContent).toBe('Correct!')
    for (const option of ['x', 'y', 'z', 'pass']) {
      expect((screen.getByRole('button', { name: option }) as HTMLButtonElement).disabled).toBe(true)
    }
  })

  it('starts accomplished with the options locked when accomplished is set', () => {
    render(<LocationCard geography={geography} accomplished onComplete={vi.fn()} onClose={vi.fn()} />)
    expect(screen.getByRole('img', { name: 'Accomplished' })).toBeTruthy()
    for (const option of ['x', 'y', 'z', 'pass']) {
      expect((screen.getByRole('button', { name: option }) as HTMLButtonElement).disabled).toBe(true)
    }
  })

  it('calls onClose from the Close button', async () => {
    const { onClose, user } = renderCard()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
