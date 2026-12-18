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

const renderCard = (geo: Geography = geography, failedIds: string[] = []) => {
  const onComplete = vi.fn()
  const onFail = vi.fn()
  const onClose = vi.fn()
  render(
    <LocationCard geography={geo} failedIds={failedIds} onComplete={onComplete} onFail={onFail} onClose={onClose} />,
  )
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

  it('moves on to a question neither failed nor current after two wrong picks', async () => {
    const third = { id: 'q-c', prompt: 'Prompt C', options: ['c'], answerIndex: 0 }
    const { user } = renderCard({ ...geography, questions: [...geography.questions, third] }, ['q-c'])
    await user.click(button('pass'))
    await user.click(button('x'))
    expect(screen.queryByRole('button', { name: 'Next question' })).toBeTruthy()

    await user.click(button('Next question'))
    expect(screen.getByText('Prompt B')).toBeTruthy()
    expect(screen.queryByText('Prompt A')).toBeNull()
    expect(screen.getByRole('status').textContent).toBe('')
    expect(button('other').disabled).toBe(false)
    expect(screen.queryByRole('button', { name: 'Next question' })).toBeNull()
  })

  it('opens on currentId and reports the question it moves to', async () => {
    const third = { id: 'q-c', prompt: 'Prompt C', options: ['c', 'd'], answerIndex: 0 }
    const onQuestionChange = vi.fn()
    const user = userEvent.setup()
    render(
      <LocationCard
        geography={{ ...geography, questions: [...geography.questions, third] }}
        failedIds={['q-a']}
        currentId="q-c"
        onQuestionChange={onQuestionChange}
        onComplete={vi.fn()}
        onClose={vi.fn()}
      />,
    )
    expect(screen.getByText('Prompt C')).toBeTruthy()
    await user.click(button('d'))
    await user.click(button('c'))
    expect(onQuestionChange).not.toHaveBeenCalled()
  })

  it('reports the question it moves to after a fail', async () => {
    const onQuestionChange = vi.fn()
    const user = userEvent.setup()
    render(<LocationCard geography={geography} onQuestionChange={onQuestionChange} onComplete={vi.fn()} onClose={vi.fn()} />)
    await user.click(button('pass'))
    await user.click(button('x'))
    expect(onQuestionChange).not.toHaveBeenCalled()
    await user.click(button('Next question'))
    expect(onQuestionChange).toHaveBeenCalledExactlyOnceWith('q-b')
  })

  it('starts the only question over with Try again in a pool of 1', async () => {
    const { onFail, user } = renderCard({ ...geography, questions: [geography.questions[0]] })
    await user.click(button('pass'))
    await user.click(button('x'))
    expect(onFail).toHaveBeenCalledWith('q-a')

    await user.click(button('Try again'))
    expect(screen.getByText('Prompt A')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('')
    for (const option of ['x', 'y', 'z', 'pass']) {
      expect(button(option).disabled).toBe(false)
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
    render(<LocationCard geography={geography} accomplished currentId="q-b" onComplete={vi.fn()} onClose={vi.fn()} />)
    // A done location opens on its first question, not the one saved as current.
    expect(screen.getByText('Prompt A')).toBeTruthy()
    expect(screen.getByRole('img', { name: 'Accomplished' })).toBeTruthy()
    // The question shown may not be the one answered, so the card doesn't call it correct.
    expect(screen.getByRole('status').textContent).toBe('')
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
