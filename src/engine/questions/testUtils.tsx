import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { LocationCard } from '../LocationCard'
import type { Question } from '../types'

/** Renders a card whose pool is `questions` and moves on to its challenge, which shows the first one. */
export async function renderChallenge(...questions: Question[]) {
  const onComplete = vi.fn()
  const onFail = vi.fn()
  const user = userEvent.setup()
  render(
    <LocationCard
      geography={{ id: 'geo', name: 'Geo', lat: 0, lon: 0, card: { title: 'Card', date: 'Date', history: ['Story'] }, questions }}
      onComplete={onComplete}
      onFail={onFail}
      onClose={vi.fn()}
    />,
  )
  await user.click(screen.getByRole('button', { name: 'Take the challenge' }))
  return { onComplete, onFail, user }
}

/** Goes to the story with the step tabs and back to the challenge. */
export async function tripToStory(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('tab', { name: /Story/ }))
  await user.click(screen.getByRole('tab', { name: /Challenge/ }))
}

export const button = (name: string | RegExp) => screen.getByRole('button', { name }) as HTMLButtonElement
export const statusText = () => screen.getByRole('status').textContent
