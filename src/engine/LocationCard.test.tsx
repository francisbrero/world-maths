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

/** Renders the card on its story step. */
const renderStory = (geo: Geography = geography, failedIds: string[] = []) => {
  const onComplete = vi.fn()
  const onFail = vi.fn()
  const onClose = vi.fn()
  render(
    <LocationCard
      geography={geo}
      levelTitle="Level A"
      failedIds={failedIds}
      onComplete={onComplete}
      onFail={onFail}
      onClose={onClose}
    />,
  )
  return { onComplete, onFail, onClose, user: userEvent.setup() }
}

const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement

/** Renders the card and moves on to its challenge step. */
const renderCard = async (geo: Geography = geography, failedIds: string[] = []) => {
  const rendered = renderStory(geo, failedIds)
  await rendered.user.click(button('Take the challenge'))
  return rendered
}

afterEach(cleanup)

describe('LocationCard', () => {
  it('opens on the story: place, title, date and level, paragraphs, and no question yet', () => {
    renderStory()
    expect(screen.getByRole('dialog', { name: 'Card A' })).toBeTruthy()
    expect(screen.getByText('Geo A')).toBeTruthy()
    expect(screen.getByText('Date A')).toBeTruthy()
    expect(screen.getByText('Level A')).toBeTruthy()
    expect(screen.getByText('Paragraph one')).toBeTruthy()
    expect(screen.getByText('Paragraph two')).toBeTruthy()
    expect(screen.queryByRole('blockquote')).toBeNull()
    expect(screen.queryByText('Prompt A')).toBeNull()
    expect(screen.queryByRole('button', { name: 'x' })).toBeNull()
  })

  it('shows the key fact after the first paragraph', () => {
    renderStory({ ...geography, card: { ...geography.card, keyFact: 'Fact A' } })
    const quote = screen.getByRole('blockquote')
    expect(quote.textContent).toBe('Fact A')
    const [first, second] = [screen.getByText('Paragraph one'), screen.getByText('Paragraph two')]
    expect(first.compareDocumentPosition(quote) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(quote.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('Take the challenge shows the question, and the back link returns to the story', async () => {
    const { user } = renderStory()
    await user.click(button('Take the challenge'))
    expect(screen.getByText('Prompt A')).toBeTruthy()
    expect(screen.queryByText('Paragraph one')).toBeNull()
    expect(screen.getByRole('dialog', { name: 'Card A' })).toBeTruthy()

    await user.click(button('x'))
    await user.click(button('Back to the story'))
    expect(screen.getByText('Paragraph one')).toBeTruthy()
    expect(screen.queryByText('Prompt A')).toBeNull()

    // Coming back keeps the answer state: still one try left, with the hint.
    await user.click(button('Take the challenge'))
    expect(button('x').disabled).toBe(true)
    expect(screen.getByText('Hint: Hint A')).toBeTruthy()
  })

  it('shows the challenge with one button per option', async () => {
    await renderCard()
    expect(screen.getByText('Prompt A')).toBeTruthy()
    expect(screen.queryByText('Prompt B')).toBeNull()
    expect(screen.queryByRole('button', { name: 'other' })).toBeNull()
    for (const option of ['x', 'y', 'z', 'pass']) {
      expect(screen.getByRole('button', { name: option })).toBeTruthy()
    }
  })

  it('completes on the second try after showing the hint', async () => {
    const { onComplete, onFail, user } = await renderCard()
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
    const { onComplete, onFail, user } = await renderCard()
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
    const { user } = await renderCard({ ...geography, questions: [...geography.questions, third] }, ['q-c'])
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

  it('reports the question it moves to after a fail', async () => {
    const onQuestionChange = vi.fn()
    const user = userEvent.setup()
    render(<LocationCard geography={geography} onQuestionChange={onQuestionChange} onComplete={vi.fn()} onClose={vi.fn()} />)
    await user.click(button('Take the challenge'))
    await user.click(button('pass'))
    await user.click(button('x'))
    expect(onQuestionChange).not.toHaveBeenCalled()
    await user.click(button('Next question'))
    expect(onQuestionChange).toHaveBeenCalledExactlyOnceWith('q-b')
  })

  it('starts the only question over with Try again in a pool of 1', async () => {
    const { onFail, user } = await renderCard({ ...geography, questions: [geography.questions[0]] })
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
    const { onComplete, user } = await renderCard({ ...geography, questions: [{ ...first, hint: undefined }, ...rest] })
    await user.click(button('pass'))
    expect(screen.getByRole('status').textContent).toBe('Not quite, try again.')
    expect(screen.queryByText(/^Hint:/)).toBeNull()
    expect(button('z').disabled).toBe(false)

    await user.click(button('z'))
    expect(onComplete).toHaveBeenCalledWith('geo-a')
  })

  it('shows the explanation and Back to the map after the right pick', async () => {
    const [first, ...rest] = geography.questions
    const { onClose, user } = await renderCard({ ...geography, questions: [{ ...first, explanation: 'Because A' }, ...rest] })
    expect(screen.queryByText('Because A')).toBeNull()
    await user.click(button('z'))
    expect(screen.getByText('Because A')).toBeTruthy()
    expect(document.activeElement).toBe(button('Back to the map'))
    await user.click(button('Back to the map'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onComplete once on the right pick and locks the options', async () => {
    const { onComplete, user } = await renderCard()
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

  it('starts accomplished with the options locked when accomplished is set', async () => {
    const user = userEvent.setup()
    render(<LocationCard geography={geography} accomplished currentId="q-b" onComplete={vi.fn()} onClose={vi.fn()} />)
    expect(screen.getByRole('img', { name: 'Accomplished' })).toBeTruthy()
    await user.click(button('See the challenge'))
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
    const { onClose, user } = renderStory()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose on Escape', async () => {
    const { onClose, user } = renderStory()
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('keeps focus in the options after a wrong pick and moves it to the next action after the last pick', async () => {
    const { user } = await renderCard()
    button('pass').focus()
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(button('x'))
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(button('Next question'))
  })
})
