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
    { id: 'q-a', prompt: 'Prompt A', options: ['x', 'y', 'z', 'pass'], answerIndex: 2, hint: 'Hint A' },
    { id: 'q-b', prompt: 'Prompt B', options: ['other'], answerIndex: 0 },
  ],
}

const renderCard = (geo: Geography = geography) => {
  const onComplete = vi.fn()
  const onFail = vi.fn()
  const onClose = vi.fn()
  render(<LocationCard geography={geo} onComplete={onComplete} onFail={onFail} onClose={onClose} />)
  return { onComplete, onFail, onClose, user: userEvent.setup() }
}

const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement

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

  it('completes on the second try after showing the hint', async () => {
    const { onComplete, onFail, user } = renderCard()
    expect(screen.queryByText('Hint: Hint A')).toBeNull()
    await user.click(button('pass'))
    expect(screen.getByRole('status').textContent).toBe('Not quite, try again.')
    expect(screen.getByText('Hint: Hint A')).toBeTruthy()
    expect(button('pass').disabled).toBe(true)
    expect(onComplete).not.toHaveBeenCalled()

    await user.click(button('z'))
    expect(onComplete).toHaveBeenCalledWith('geo-a')
    expect(onFail).not.toHaveBeenCalled()
  })

  it('calls onFail after two wrong picks and locks the options', async () => {
    const { onComplete, onFail, user } = renderCard()
    await user.click(button('pass'))
    await user.click(button('x'))
    expect(onFail).toHaveBeenCalledTimes(1)
    expect(onFail).toHaveBeenCalledWith('q-a')
    expect(onComplete).not.toHaveBeenCalled()
    expect(screen.getByRole('status').textContent).toBe('No tries left.')
    expect(screen.queryByText('Hint: Hint A')).toBeNull()
    for (const option of ['x', 'y', 'z', 'pass']) {
      expect(button(option).disabled).toBe(true)
    }
  })

  it('allows a second try on a question without a hint', async () => {
    const [first, ...rest] = geography.questions
    const { onComplete, user } = renderCard({ ...geography, questions: [{ ...first, hint: undefined }, ...rest] })
    await user.click(button('pass'))
    expect(screen.getByRole('status').textContent).toBe('Not quite, try again.')
    expect(screen.queryByText(/^Hint:/)).toBeNull()
    expect(button('z').disabled).toBe(false)

    await user.click(button('z'))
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
