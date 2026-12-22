import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { loadLevels } from './engine/loadLevels'
import { placesText } from './engine/places'
import type { ChoiceQuestion, Level, Question } from './engine/types'

// The app plays fixture levels, so these tests don't depend on real content.
// A test can swap `content.levels` before rendering.
const content = vi.hoisted(() => ({ levels: [] as Level[] }))
vi.mock('./content/levels', () => content)

const levels = loadLevels(import.meta.glob('./engine/__fixtures__/game/*.json', { eager: true, import: 'default' }))
const level = levels[0]
const geography = level.geographies[0]
// The fixture levels' questions are all multiple choice.
const question = geography.questions[0] as ChoiceQuestion
const right = question.options[question.answerIndex]
const wrong = question.options.find((_, i) => i !== question.answerIndex) as string
const second = levels[1]
const continueName = `Continue to ${second.title}`

/** The level-complete panel over the map, if shown. */
const completePanel = () => screen.queryByRole('region', { name: /^You've completed the |^You finished every level$/ })

type User = ReturnType<typeof userEvent.setup>

/** Opens a location's card from its pin and moves on to the challenge. */
async function openCard(user: User, name: string) {
  await user.click(screen.getByRole('button', { name }))
  await user.click(screen.getByRole('tab', { name: 'Challenge' }))
}

/** Accomplishes every location of `lvl` by picking each card's right answer. */
async function completeLevel(user: User, lvl: (typeof levels)[number]) {
  for (const g of lvl.geographies) {
    const q = g.questions[0] as ChoiceQuestion
    await openCard(user, g.name)
    await user.click(screen.getByRole('button', { name: q.options[q.answerIndex] }))
    await user.click(screen.getByRole('button', { name: 'Close' }))
  }
}

/** Fails the question on the open card with two wrong picks and returns its id. */
async function failShownQuestion(user: User): Promise<string> {
  const card = screen.getByRole('dialog', { name: geography.card.title })
  const shown = geography.questions.filter((q) => within(card).queryByText(q.prompt))
  expect(shown).toHaveLength(1)
  const [q] = shown as ChoiceQuestion[]
  const wrongs = q.options.filter((_, i) => i !== q.answerIndex)
  await user.click(within(card).getByRole('button', { name: wrongs[0] }))
  await user.click(within(card).getByRole('button', { name: wrongs[1] }))
  expect(within(card).getByRole('status').textContent).toBe('No tries left.')
  return q.id
}

const saved = () => JSON.parse(localStorage.getItem('world-maths.progress') ?? '{}')
const savedFailed = () => saved().failed[level.id][geography.id]

/** The prompt of the question on the open card. */
function shownPrompt(): string {
  const card = screen.getByRole('dialog', { name: geography.card.title })
  const shown = geography.questions.filter((q) => within(card).queryByText(q.prompt))
  expect(shown).toHaveLength(1)
  return shown[0].prompt
}

/** Resets progress from the header menu, confirming when asked. */
async function resetProgress(user: User) {
  await user.click(screen.getByRole('button', { name: 'Menu' }))
  await user.click(screen.getByRole('button', { name: 'Reset progress' }))
  await user.click(screen.getByRole('button', { name: 'Reset' }))
}

/** Unmounts and mounts the app again, as a page reload does. */
function reload() {
  cleanup()
  render(<App />)
}

describe('App', () => {
  beforeEach(() => {
    content.levels = levels
  })

  afterEach(() => {
    cleanup()
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('shows the game title, the level title and the first level geography as a pin', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'World Maths' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: level.title })).toBeTruthy()
    expect(screen.getByRole('button', { name: geography.name })).toBeTruthy()
  })

  it('shows the places done in the level on screen, in the header and the level progress bar', async () => {
    const user = userEvent.setup()
    render(<App />)
    const total = level.geographies.length
    const bar = () => screen.getByRole('progressbar', { name: 'Level progress' })
    expect(screen.getByText(placesText(0, total))).toBeTruthy()
    expect(bar().getAttribute('aria-valuenow')).toBe('0')

    await completeLevel(user, level)
    expect(screen.getByText(placesText(total, total))).toBeTruthy()
    expect(bar().getAttribute('aria-valuenow')).toBe(String(total))

    await user.click(screen.getByRole('button', { name: continueName }))
    expect(bar().getAttribute('aria-valuenow')).toBe('0')
    expect(bar().getAttribute('aria-valuemax')).toBe(String(second.geographies.length))
  })

  it('plays the V0 loop: pin, wrong answer, right answer, accomplished card and level complete', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(completePanel()).toBeNull()

    await openCard(user, geography.name)
    const card = screen.getByRole('dialog', { name: geography.card.title })

    await user.click(within(card).getByRole('button', { name: wrong }))
    expect(within(card).getByRole('status').textContent).toBe('Not quite, try again.')
    expect(within(card).queryByRole('img', { name: 'Accomplished' })).toBeNull()
    expect(completePanel()).toBeNull()

    await user.click(within(card).getByRole('button', { name: right }))
    expect(within(card).getByRole('img', { name: 'Accomplished' })).toBeTruthy()
    expect(screen.getByRole('button', { name: `${geography.name} (done)` })).toBeTruthy()
    // The celebration waits until the card is closed, so it isn't hidden behind it.
    expect(completePanel()).toBeNull()
    await user.click(within(card).getByRole('button', { name: 'Close' }))
    expect(completePanel()?.textContent).toContain('Level complete')
  })

  it('reopens a done card as accomplished', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openCard(user, geography.name)
    await user.click(screen.getByRole('button', { name: right }))
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    // The fixture level has one place, so the level-complete panel covers the map.
    await user.click(screen.getByRole('button', { name: 'Stay on this map' }))

    await user.click(screen.getByRole('button', { name: `${geography.name} (done)` }))
    const card = screen.getByRole('dialog', { name: geography.card.title })
    expect(within(card).getByRole('img', { name: 'Accomplished' })).toBeTruthy()
    await user.click(within(card).getByRole('tab', { name: 'Challenge' }))
    expect((within(card).getByRole('button', { name: right }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('moves focus into the card when it opens and back to the pin when it closes', async () => {
    const user = userEvent.setup()
    render(<App />)
    const pin = screen.getByRole('button', { name: geography.name })

    await user.click(pin)
    expect(document.activeElement).toBe(screen.getByRole('dialog', { name: geography.card.title }))
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(pin)

    // From the keyboard: Enter on the pin, the Challenge tab, Escape.
    await user.keyboard('{Enter}')
    await user.click(screen.getByRole('tab', { name: 'Challenge' }))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(pin)
  })

  it('puts focus back on the pin after a click that left focus elsewhere, as in Safari', async () => {
    // Safari doesn't focus a button on click: a bare click event leaves focus on the page.
    const user = userEvent.setup()
    render(<App />)
    const pin = screen.getByRole('button', { name: geography.name })

    fireEvent.click(pin)
    expect(document.activeElement).toBe(screen.getByRole('dialog', { name: geography.card.title }))
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(pin)

    ;(document.activeElement as HTMLElement).blur()
    fireEvent.click(pin)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(pin)

  })

  it('puts focus back on the last pin clicked when another pin is clicked while a card is open', async () => {
    const neighbour = { ...geography, id: 'neighbour', name: 'Neighbour', card: { ...geography.card, title: 'Neighbour card' } }
    content.levels = [{ ...level, geographies: [geography, neighbour] }]
    const user = userEvent.setup()
    render(<App />)
    const pin = screen.getByRole('button', { name: geography.name })
    const other = screen.getByRole('button', { name: neighbour.name })

    // Safari-style clicks: focus is in the first card when the second pin is clicked, and the
    // click itself doesn't move it.
    fireEvent.click(pin)
    fireEvent.click(other)
    expect(screen.getByRole('dialog', { name: neighbour.card.title })).toBeTruthy()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(other)
  })

  it('never shows a failed question again until all of them are failed, then restarts the card', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openCard(user, geography.name)
    expect(geography.questions).toHaveLength(10)

    const failed: string[] = []
    for (const _ of geography.questions) {
      const id = await failShownQuestion(user)
      expect(failed).not.toContain(id)
      failed.push(id)
      await user.click(screen.getByRole('button', { name: 'Next question' }))
    }
    expect(savedFailed()).toEqual([])
    expect(screen.getByRole('status').textContent).toBe('')
    expect(screen.queryByText(geography.questions.find((q) => q.id === failed[9])!.prompt)).toBeNull()
  })

  it('keeps failed questions out after a reload', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openCard(user, geography.name)
    const id = await failShownQuestion(user)
    expect(id).toBe(question.id)

    reload()
    await openCard(user, geography.name)
    expect(savedFailed()).toEqual([question.id])
    expect(screen.queryByText(question.prompt)).toBeNull()
    expect(screen.getByText(geography.questions[1].prompt)).toBeTruthy()
  })

  it('reopens a card on the question it moved to, also after a reload, until Reset progress', async () => {
    // Rotation picks the last question left, so the card doesn't land on the file-order fallback.
    vi.spyOn(Math, 'random').mockReturnValue(0.99)
    const last = geography.questions[geography.questions.length - 1]
    const user = userEvent.setup()
    render(<App />)
    await openCard(user, geography.name)
    expect(await failShownQuestion(user)).toBe(question.id)
    await user.click(screen.getByRole('button', { name: 'Next question' }))
    expect(shownPrompt()).toBe(last.prompt)

    await user.click(screen.getByRole('button', { name: 'Close' }))
    await openCard(user, geography.name)
    expect(shownPrompt()).toBe(last.prompt)

    reload()
    expect(saved().current[level.id][geography.id]).toBe(last.id)
    await openCard(user, geography.name)
    expect(shownPrompt()).toBe(last.prompt)

    await user.click(screen.getByRole('button', { name: 'Close' }))
    await resetProgress(user)
    await openCard(user, geography.name)
    expect(shownPrompt()).toBe(question.prompt)
  })

  it('keeps level 2 locked until level 1 is complete, then moves on with the Continue button', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.queryByRole('heading', { name: second.title })).toBeNull()
    expect(screen.queryByRole('button', { name: continueName })).toBeNull()

    await completeLevel(user, level)
    const panel = completePanel()!
    expect(panel.textContent).toContain(`You've completed the ${level.title} level`)
    expect(panel.querySelector('.level-complete__number')?.textContent).toBe(String(level.geographies.length))
    await user.click(within(panel).getByRole('button', { name: continueName }))

    expect(screen.getByRole('heading', { name: second.title })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: level.title })).toBeNull()
    expect(screen.getByRole('button', { name: second.geographies[0].name })).toBeTruthy()
    expect(completePanel()).toBeNull()
  })

  it('closes the level-complete panel to show the finished map, and shows it again on a return to the level', async () => {
    const user = userEvent.setup()
    render(<App />)
    await completeLevel(user, level)
    const pin = () => screen.getByRole('button', { name: `${geography.name} (done)` })
    // Under the panel the map is inert.
    expect(pin().closest('[inert]')).not.toBeNull()
    await user.click(within(completePanel()!).getByRole('button', { name: 'Stay on this map' }))
    expect(completePanel()).toBeNull()
    expect(pin().closest('[inert]')).toBeNull()
    await user.click(screen.getByRole('button', { name: `${geography.name} (done)` }))
    expect(screen.getByRole('dialog', { name: geography.card.title })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Close' }))

    const timeline = screen.getByRole('navigation', { name: 'Timeline' })
    await user.click(within(timeline).getByRole('button', { name: `${second.title}, ${second.period}` }))
    await user.click(within(timeline).getByRole('button', { name: `${level.title}, ${level.period} (done)` }))
    expect(within(completePanel()!).getByRole('button', { name: continueName })).toBeTruthy()
  })

  it('draws each level on its own base map, fading the new one in', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    const map = () => container.querySelector<HTMLElement>('.world-map')
    const first = map()
    expect(first?.dataset.map).toBe(level.map)

    await completeLevel(user, level)
    await user.click(screen.getByRole('button', { name: continueName }))
    expect(map()?.dataset.map).toBe(second.map)
    expect(second.map).not.toBe(level.map)
    // A new map element, so its fade-in animation plays again.
    expect(map()).not.toBe(first)
  })

  it('the timeline goes back to a completed level and keeps locked levels locked', async () => {
    const user = userEvent.setup()
    render(<App />)
    const stop = (lvl: (typeof levels)[number], state = '') =>
      screen.getByRole('button', { name: `${lvl.title}, ${lvl.period}${state}` }) as HTMLButtonElement
    expect(stop(second, ' (locked)').disabled).toBe(true)
    await user.click(stop(second, ' (locked)'))
    expect(screen.getByRole('heading', { name: level.title })).toBeTruthy()

    await completeLevel(user, level)
    await user.click(screen.getByRole('button', { name: continueName }))
    expect(stop(second).getAttribute('aria-current')).toBe('step')

    await user.click(stop(level, ' (done)'))
    expect(screen.getByRole('heading', { name: level.title })).toBeTruthy()
    expect(screen.getByRole('button', { name: `${geography.name} (done)` })).toBeTruthy()
    expect(stop(level, ' (done)').getAttribute('aria-current')).toBe('step')

    reload()
    expect(screen.getByRole('heading', { name: level.title })).toBeTruthy()
    await user.click(stop(second))
    expect(screen.getByRole('heading', { name: second.title })).toBeTruthy()
  })

  it('restores the level and the done locations after a reload', async () => {
    const user = userEvent.setup()
    render(<App />)
    await completeLevel(user, level)

    reload()
    expect(screen.getByRole('heading', { name: level.title })).toBeTruthy()
    expect(screen.getByRole('button', { name: `${geography.name} (done)` })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: continueName }))

    reload()
    expect(screen.getByRole('heading', { name: second.title })).toBeTruthy()
  })

  it('Reset progress returns to level 1 with nothing done, also after a reload', async () => {
    const user = userEvent.setup()
    render(<App />)
    await completeLevel(user, level)
    await user.click(screen.getByRole('button', { name: continueName }))

    // Cancel keeps everything.
    await user.click(screen.getByRole('button', { name: 'Menu' }))
    await user.click(screen.getByRole('button', { name: 'Reset progress' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByRole('heading', { name: second.title })).toBeTruthy()

    await resetProgress(user)
    expect(screen.getByRole('heading', { name: level.title })).toBeTruthy()
    expect(screen.getByRole('button', { name: geography.name })).toBeTruthy()
    expect(completePanel()).toBeNull()

    reload()
    expect(screen.getByRole('heading', { name: level.title })).toBeTruthy()
    expect(screen.getByRole('button', { name: geography.name })).toBeTruthy()
  })

  it('rotates and tracks failed questions across question types, also after a reload', async () => {
    const order: Question = { id: 'q-order', type: 'order', prompt: 'Order these', items: ['a', 'b', 'c'] }
    const fill: Question = { id: 'q-fill', type: 'fill', prompt: 'Type it', answer: '42' }
    content.levels = [{ ...level, geographies: [{ ...geography, questions: [order, fill] }, ...level.geographies.slice(1)] }]
    const user = userEvent.setup()
    render(<App />)
    await openCard(user, geography.name)
    const card = () => screen.getByRole('dialog', { name: geography.card.title })
    const shownOrder = () => [...card().querySelectorAll('.order-question__text')].map((el) => el.textContent)

    // Two wrong orders: the shuffled one, then another one put together with Move up.
    await user.click(within(card()).getByRole('button', { name: 'Check' }))
    const target = shownOrder().join() === 'c,b,a' ? ['b', 'c', 'a'] : ['c', 'b', 'a']
    for (let i = 0; i < target.length; i++) {
      while (shownOrder().indexOf(target[i]) > i) await user.click(within(card()).getByRole('button', { name: `Move ${target[i]} up` }))
    }
    await user.click(within(card()).getByRole('button', { name: 'Check' }))
    expect(within(card()).getByRole('status').textContent).toBe('No tries left.')
    expect(savedFailed()).toEqual(['q-order'])

    await user.click(within(card()).getByRole('button', { name: 'Next question' }))
    expect(within(card()).getByText('Type it')).toBeTruthy()
    reload()
    await openCard(user, geography.name)
    expect(within(card()).getByText('Type it')).toBeTruthy()
    expect(within(card()).queryByText('Order these')).toBeNull()

    // Failing the fill question too fails the whole pool: the card restarts.
    await user.type(within(card()).getByRole('textbox', { name: 'Type it' }), '41{Enter}')
    await user.keyboard('43{Enter}')
    expect(within(card()).getByRole('status').textContent).toBe('No tries left.')
    expect(savedFailed()).toEqual([])
  })

  it('with a single level: completing it finishes the game, with no Continue button and one timeline stop', async () => {
    content.levels = [level]
    const user = userEvent.setup()
    render(<App />)
    const timeline = screen.getByRole('navigation', { name: 'Timeline' })
    expect(within(timeline).getAllByRole('button')).toHaveLength(1)

    await completeLevel(user, level)
    expect(completePanel()?.textContent).toContain('You finished every level')
    expect(screen.queryByRole('button', { name: /^Continue to / })).toBeNull()
    expect(within(timeline).getByRole('button', { name: `${level.title}, ${level.period} (done)` })).toBeTruthy()
  })

  it('opens on the first real level when the save names levels and locations that no longer exist', async () => {
    const actual = await vi.importActual<typeof import('./content/levels')>('./content/levels')
    const [first] = actual.levels
    content.levels = actual.levels
    // A save from the removed placeholder levels: level 1 done, the player on level 2.
    localStorage.setItem(
      'world-maths.progress',
      JSON.stringify({
        levelId: 'placeholder-2',
        done: { placeholder: ['alexandria'], 'placeholder-2': ['babylon'] },
        failed: { placeholder: { alexandria: ['strawberry-rs'] } },
      }),
    )
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByRole('heading', { name: first.title })).toBeTruthy()
    expect(screen.queryByRole('button', { name: / \(done\)$/ })).toBeNull()
    expect(completePanel()).toBeNull()
    const g = first.geographies[0]
    await openCard(user, g.name)
    expect(within(screen.getByRole('dialog', { name: g.card.title })).getByText(g.questions[0].prompt)).toBeTruthy()
  })
})
