import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'
import { levels } from './content/levels'

const level = levels[0]
const geography = level.geographies[0]
const question = geography.questions[0]
const right = question.options[question.answerIndex]
const wrong = question.options.find((_, i) => i !== question.answerIndex) as string

describe('App', () => {
  afterEach(cleanup)

  it('shows the game title, the level title and the first level geography as a pin', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'World Maths' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: level.title })).toBeTruthy()
    expect(screen.getByRole('button', { name: geography.name })).toBeTruthy()
  })

  it('plays the V0 loop: pin, wrong answer, right answer, accomplished card and banner', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()

    await user.click(screen.getByRole('button', { name: geography.name }))
    const card = screen.getByRole('dialog', { name: geography.card.title })

    await user.click(within(card).getByRole('button', { name: wrong }))
    expect(within(card).getByRole('status').textContent).toBe('Not quite, try again.')
    expect(within(card).queryByRole('img', { name: 'Accomplished' })).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()

    await user.click(within(card).getByRole('button', { name: right }))
    expect(within(card).getByRole('img', { name: 'Accomplished' })).toBeTruthy()
    expect(screen.getByRole('button', { name: `${geography.name} (done)` })).toBeTruthy()
    expect(screen.getByRole('alert').textContent).toContain('Level complete!')
  })

  it('reopens a done card as accomplished', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: geography.name }))
    await user.click(screen.getByRole('button', { name: right }))
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()

    await user.click(screen.getByRole('button', { name: `${geography.name} (done)` }))
    const card = screen.getByRole('dialog', { name: geography.card.title })
    expect(within(card).getByRole('img', { name: 'Accomplished' })).toBeTruthy()
    expect((within(card).getByRole('button', { name: right }) as HTMLButtonElement).disabled).toBe(true)
  })
})
