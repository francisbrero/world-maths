import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { explorables, type ExplorableDefinition, type ExplorableProps } from './explorables'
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

const tab = (name: string) => screen.getByRole('tab', { name }) as HTMLButtonElement

/** Renders the card and moves on to its challenge step. */
const renderCard = async (geo: Geography = geography, failedIds: string[] = []) => {
  const rendered = renderStory(geo, failedIds)
  await rendered.user.click(tab('Challenge'))
  return rendered
}

afterEach(cleanup)

describe('LocationCard', () => {
  it('opens on the story: place, title, date and level, the first paragraph, and no question yet', () => {
    renderStory()
    expect(screen.getByRole('dialog', { name: 'Card A' })).toBeTruthy()
    expect(screen.getByText('Geo A')).toBeTruthy()
    expect(screen.getByText('Date A')).toBeTruthy()
    expect(screen.getByText('Level A')).toBeTruthy()
    expect(tab('Story').getAttribute('aria-selected')).toBe('true')
    expect(screen.getByText('Paragraph one')).toBeTruthy()
    expect(screen.queryByText('Paragraph two')).toBeNull()
    expect(screen.queryByRole('blockquote')).toBeNull()
    expect(screen.queryByText('Prompt A')).toBeNull()
    expect(screen.queryByRole('button', { name: 'x' })).toBeNull()
  })

  it('shows an old history-only card as beats with no visual, then Take the challenge', async () => {
    const { user } = renderStory()
    expect(screen.getByRole('group', { name: '1 of 2' })).toBeTruthy()
    expect(within(screen.getByRole('region', { name: 'Story' })).queryByRole('img')).toBeNull()
    // No explorable: no Try it tab, and the story leads straight to the challenge.
    expect(screen.queryByRole('tab', { name: 'Try it' })).toBeNull()
    await user.click(button('Next'))
    expect(screen.getByText('Paragraph two')).toBeTruthy()
    expect(screen.queryByText('Paragraph one')).toBeNull()
    await user.click(button('Take the challenge'))
    expect(screen.getByText('Prompt A')).toBeTruthy()
    expect(tab('Challenge').getAttribute('aria-selected')).toBe('true')
  })

  it('shows the key fact on the last beat only', async () => {
    const { user } = renderStory({ ...geography, card: { ...geography.card, keyFact: 'Fact A' } })
    expect(screen.queryByRole('blockquote')).toBeNull()
    await user.click(button('Next'))
    const quote = screen.getByRole('blockquote')
    expect(quote.textContent).toBe('Fact A')
    expect(screen.getByText('Paragraph two').compareDocumentPosition(quote) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('the Story tab returns to the story, keeping the answer state', async () => {
    const { user } = await renderCard()
    expect(screen.getByText('Prompt A')).toBeTruthy()
    expect(screen.queryByText('Paragraph one')).toBeNull()

    await user.click(button('x'))
    await user.click(tab('Story'))
    expect(screen.getByText('Paragraph one')).toBeTruthy()
    expect(screen.queryByText('Prompt A')).toBeNull()

    // Coming back keeps the answer state: still one try left, with the hint.
    await user.click(tab('Challenge'))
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
    await user.click(tab('Challenge'))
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
    // A done card opens on the story too; its last beat leads to "See the challenge".
    expect(tab('Story').getAttribute('aria-selected')).toBe('true')
    await user.click(button('Next'))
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

  it('plays the two tries over a mix of question types, moving on past failed ones', async () => {
    const fill = { id: 'q-fill', type: 'fill' as const, prompt: 'Prompt F', answer: '7', hint: 'Hint F' }
    const estimate = { id: 'q-est', type: 'estimate' as const, prompt: 'Prompt E', min: 0, max: 10, step: 1, answer: 7, tolerance: 0 }
    const tap = {
      id: 'q-tap',
      type: 'tap' as const,
      prompt: 'Prompt T',
      figure: { widget: 'graph-walk' as const, params: {} },
      hotspots: [
        { id: 'a', x: 20, y: 20, r: 5, label: 'Spot A' },
        { id: 'b', x: 60, y: 60, r: 5, label: 'Spot B' },
      ],
      answerId: 'b',
    }
    // The choice question is failed already, so the card opens on the fill question.
    const { onFail, onComplete, user } = await renderCard({ ...geography, questions: [geography.questions[0], fill, estimate, tap] }, ['q-a', 'q-est'])
    expect(screen.getByText('Prompt F')).toBeTruthy()
    await user.type(screen.getByRole('textbox', { name: 'Prompt F' }), '6{Enter}')
    expect(screen.getByText('Hint: Hint F')).toBeTruthy()
    await user.keyboard('8{Enter}')
    expect(onFail).toHaveBeenCalledExactlyOnceWith('q-fill')

    // The only question neither failed nor current is the tap question.
    await user.click(button('Next question'))
    expect(screen.getByText('Prompt T')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('')
    await user.click(button('Spot B'))
    expect(screen.getByRole('status').textContent).toBe('Correct!')
    expect(onComplete).toHaveBeenCalledWith('geo-a')
  })
})

// A card in the beats format, with an explorable. Its widget is a stand-in registered for the test.
const storyGeography: Geography = {
  ...geography,
  card: {
    title: 'Card A',
    date: 'Date A',
    beats: [
      { text: 'Beat one', visual: { kind: 'formula', text: 'x² + 10x = 39' }, alt: 'Alt one' },
      { text: 'Beat two', visual: { kind: 'quote', text: 'Quote two' }, alt: 'Alt two' },
      { text: 'Beat three', visual: { kind: 'figure', widget: 'log-scale', params: {} }, alt: 'Alt three' },
    ],
    keyFact: 'Fact A',
  },
  explorable: { kind: 'log-scale', params: { range: [1, 10] }, title: 'Explore A', prompt: 'Try this A', takeaway: 'Takeaway A' },
}

function PokeWidget({ mode, onInteract }: ExplorableProps) {
  if (mode === 'figure') return <div role="img" aria-label="Figure A" />
  return (
    <button type="button" onClick={onInteract}>
      Poke
    </button>
  )
}

describe('LocationCard story, Try it and tabs', () => {
  let saved: ExplorableDefinition | undefined
  beforeEach(() => {
    saved = explorables['log-scale']
    explorables['log-scale'] = { component: PokeWidget, validate: () => null }
  })
  afterEach(() => {
    explorables['log-scale'] = saved
  })

  const shownBeat = () => screen.getByRole('group', { name: /of 3$/ })

  it('shows one beat at a time, its visual above its text, by Next and Back', async () => {
    const { user } = renderStory(storyGeography)
    expect(shownBeat().getAttribute('aria-label')).toBe('1 of 3')
    const visual = screen.getByRole('img', { name: 'Alt one' })
    expect(visual.compareDocumentPosition(screen.getByText('Beat one')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.queryByText('Beat two')).toBeNull()
    expect(button('Back').getAttribute('aria-disabled')).toBe('true')

    await user.click(button('Next'))
    expect(screen.getByText('Beat two')).toBeTruthy()
    expect(screen.getByRole('img', { name: 'Alt two' })).toBeTruthy()
    expect(screen.queryByText('Beat one')).toBeNull()
    expect(screen.queryByRole('blockquote')).toBeNull()

    await user.click(button('Next'))
    expect(screen.getByText('Beat three')).toBeTruthy()
    expect(screen.getByRole('blockquote').textContent).toBe('Fact A')
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull()

    await user.click(button('Back'))
    expect(screen.getByText('Beat two')).toBeTruthy()
    await user.click(button('Back'))
    expect(screen.getByText('Beat one')).toBeTruthy()
    // On the first beat Back is marked disabled and does nothing, but keeps focus inside the card.
    expect(button('Back').getAttribute('aria-disabled')).toBe('true')
    await user.click(button('Back'))
    expect(screen.getByText('Beat one')).toBeTruthy()
    expect(document.activeElement).toBe(button('Back'))
  })

  it('keeps arrow keys working when Back is focused and reaches the first beat', async () => {
    const { user } = renderStory(storyGeography)
    await user.click(button('Next'))
    button('Back').focus()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByText('Beat one')).toBeTruthy()
    expect(document.activeElement).toBe(button('Back'))
    await user.keyboard('{ArrowRight}')
    expect(screen.getByText('Beat two')).toBeTruthy()
  })

  it('leaves arrow keys with a modifier to the browser', async () => {
    const { user } = renderStory(storyGeography)
    await user.keyboard('{Alt>}{ArrowRight}{/Alt}')
    await user.keyboard('{Meta>}{ArrowRight}{/Meta}')
    expect(screen.getByText('Beat one')).toBeTruthy()
  })

  it('turns beats with the left and right arrow keys, stopping at the ends', async () => {
    const { user } = renderStory(storyGeography)
    await user.keyboard('{ArrowLeft}')
    expect(shownBeat().getAttribute('aria-label')).toBe('1 of 3')
    await user.keyboard('{ArrowRight}')
    expect(screen.getByText('Beat two')).toBeTruthy()
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}')
    expect(screen.getByText('Beat three')).toBeTruthy()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByText('Beat two')).toBeTruthy()
  })

  it('turns beats with a horizontal swipe, not a vertical one', () => {
    renderStory(storyGeography)
    const swipe = (fromX: number, toX: number, dy = 0) => {
      fireEvent.touchStart(shownBeat(), { touches: [{ clientX: fromX, clientY: 300 }] })
      fireEvent.touchEnd(shownBeat(), { changedTouches: [{ clientX: toX, clientY: 300 + dy }] })
    }
    swipe(300, 150)
    expect(screen.getByText('Beat two')).toBeTruthy()
    swipe(300, 150)
    expect(screen.getByText('Beat three')).toBeTruthy()
    swipe(100, 260)
    expect(screen.getByText('Beat two')).toBeTruthy()
    // Too short, or mostly vertical: a scroll, not a swipe.
    swipe(300, 270)
    swipe(300, 200, 200)
    expect(screen.getByText('Beat two')).toBeTruthy()
  })

  it('shows where you are with dots, which jump to a beat', async () => {
    const { user } = renderStory(storyGeography)
    expect(button('Beat 1 of 3').getAttribute('aria-current')).toBe('step')
    await user.click(button('Beat 3 of 3'))
    expect(screen.getByText('Beat three')).toBeTruthy()
    expect(button('Beat 3 of 3').getAttribute('aria-current')).toBe('step')
    expect(button('Beat 1 of 3').getAttribute('aria-current')).toBeNull()
  })

  it('leads from the last beat to Try it, then to the challenge', async () => {
    const { user } = renderStory(storyGeography)
    await user.click(button('Beat 3 of 3'))
    await user.click(button('Try it'))
    expect(tab('Try it').getAttribute('aria-selected')).toBe('true')
    expect(screen.getByRole('heading', { name: 'Explore A' })).toBeTruthy()
    expect(screen.getByText('Try this A')).toBeTruthy()
    // Focus goes to the top of the new step, since the pressed button is gone.
    expect(document.activeElement).toBe(screen.getByRole('tabpanel'))

    await user.click(button('Take the challenge'))
    expect(screen.getByText('Prompt A')).toBeTruthy()
  })

  it('shows the takeaway after the first interaction with the explorable', async () => {
    const { user } = renderStory(storyGeography)
    await user.click(tab('Try it'))
    expect(screen.queryByText('Takeaway A')).toBeNull()
    await user.click(button('Poke'))
    expect(screen.getByText('Takeaway A')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Show me' })).toBeNull()

    // It stays shown after visiting another step.
    await user.click(tab('Challenge'))
    await user.click(tab('Try it'))
    expect(screen.getByText('Takeaway A')).toBeTruthy()
  })

  it('shows the takeaway on Show me, and moves focus to it', async () => {
    const { user } = renderStory(storyGeography)
    await user.click(tab('Try it'))
    await user.click(button('Show me'))
    expect(document.activeElement).toBe(screen.getByText('Takeaway A'))
  })

  it('switches steps with the tabs, by click and by arrow keys, keeping focus on the tabs', async () => {
    const { user } = renderStory(storyGeography)
    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['1Story', '2Try it', '3Challenge'])
    expect(screen.getByRole('tabpanel').getAttribute('aria-labelledby')).toBe(tab('Story').id)

    await user.click(tab('Challenge'))
    expect(screen.getByText('Prompt A')).toBeTruthy()
    expect(document.activeElement).toBe(tab('Challenge'))
    expect(screen.getByRole('tabpanel').getAttribute('aria-labelledby')).toBe(tab('Challenge').id)

    await user.keyboard('{ArrowLeft}')
    expect(tab('Try it').getAttribute('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(tab('Try it'))
    expect(screen.getByText('Try this A')).toBeTruthy()

    await user.keyboard('{Home}')
    expect(document.activeElement).toBe(tab('Story'))
    expect(screen.getByText('Beat one')).toBeTruthy()
    await user.keyboard('{End}')
    expect(document.activeElement).toBe(tab('Challenge'))
    expect(tab('Challenge').getAttribute('aria-selected')).toBe('true')
    // On the tabs, arrows move between tabs, not beats; they wrap at the ends.
    await user.keyboard('{ArrowRight}')
    expect(tab('Story').getAttribute('aria-selected')).toBe('true')
    expect(screen.getByText('Beat one')).toBeTruthy()
    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(tab('Challenge'))

    // Only the selected tab is in the Tab order.
    expect(screen.getAllByRole('tab').map((t) => t.tabIndex)).toEqual([-1, -1, 0])
  })

  it('shows the beats, not the history, of a card that has both', () => {
    renderStory({ ...storyGeography, card: { ...storyGeography.card, history: ['Paragraph one'] } })
    expect(screen.getByText('Beat one')).toBeTruthy()
    expect(screen.queryByText('Paragraph one')).toBeNull()
  })

  it('remembers the beat when the player comes back to the story', async () => {
    const { user } = renderStory(storyGeography)
    await user.click(button('Next'))
    await user.click(tab('Challenge'))
    await user.click(tab('Story'))
    expect(screen.getByText('Beat two')).toBeTruthy()
  })
})
