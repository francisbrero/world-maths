import { cleanup, screen, within } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { explorables, type ExplorableDefinition, type ExplorableProps } from '../explorables'
import type { TapQuestion } from '../types'
import { button, renderChallenge, statusText } from './testUtils'

const question: TapQuestion = {
  id: 'q-tap',
  type: 'tap',
  prompt: 'Tap the island',
  figure: { widget: 'graph-walk', params: { backdrop: 'river' } },
  hotspots: [
    { id: 'north', x: 30, y: 20, r: 8, label: 'North bank' },
    { id: 'island', x: 50, y: 50, r: 10, label: 'Kneiphof island' },
    { id: 'south', x: 70, y: 80, r: 8, label: 'South bank' },
  ],
  answerId: 'island',
  hint: 'Hint T',
  explanation: 'Because T',
}

// A stand-in widget that shows the mode and params it was given.
const real = explorables['graph-walk']
const Stub = ({ mode, params }: ExplorableProps) => <svg role="img" aria-label={`${mode} ${String(params.backdrop)}`} />
beforeAll(() => {
  explorables['graph-walk'] = { component: Stub, validate: () => null } satisfies ExplorableDefinition
})
afterAll(() => {
  if (real) explorables['graph-walk'] = real
  else delete explorables['graph-walk']
})

afterEach(cleanup)

describe('TapQuestion', () => {
  it('draws the widget as a figure, with a button named by its label over each hotspot', async () => {
    await renderChallenge(question)
    const group = screen.getByRole('group', { name: 'Tap the island' })
    expect(within(group).getByRole('img', { name: 'figure river' })).toBeTruthy()
    const island = button('Kneiphof island')
    expect(island.style.getPropertyValue('--x')).toBe('50%')
    expect(island.style.getPropertyValue('--y')).toBe('50%')
    expect(island.style.getPropertyValue('--d')).toBe('20%')
    expect(button('North bank')).toBeTruthy()
    expect(button('South bank')).toBeTruthy()
  })

  it('answers from the keyboard: a wrong spot is disabled with the hint, and focus moves to the next spot', async () => {
    const { user, onComplete } = await renderChallenge(question)
    button('North bank').focus()
    await user.keyboard('{Enter}')
    expect(statusText()).toBe('Not quite, try again.')
    expect(screen.getByText('Hint: Hint T')).toBeTruthy()
    expect(button('North bank').disabled).toBe(true)
    expect(document.activeElement).toBe(button('Kneiphof island'))
    await user.keyboard(' ')
    expect(statusText()).toBe('Correct!')
    expect(onComplete).toHaveBeenCalledWith('geo')
    expect(button('Kneiphof island').dataset.state).toBe('right')
    expect(button('South bank').disabled).toBe(true)
  })

  it('fails after two wrong spots', async () => {
    const { user, onFail } = await renderChallenge(question)
    await user.click(button('North bank'))
    await user.click(button('South bank'))
    expect(statusText()).toBe('No tries left.')
    expect(onFail).toHaveBeenCalledExactlyOnceWith('q-tap')
    expect(button('Kneiphof island').disabled).toBe(true)
    expect(button('Kneiphof island').dataset.state).toBe('idle')
  })
})
