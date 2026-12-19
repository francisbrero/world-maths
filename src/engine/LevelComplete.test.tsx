import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LevelComplete } from './LevelComplete'

const renderPanel = (props: { places?: number; nextTitle?: string } = {}) => {
  const onContinue = vi.fn()
  const onDismiss = vi.fn()
  render(<LevelComplete title="Level A" places={3} {...props} onContinue={onContinue} onDismiss={onDismiss} />)
  return { onContinue, onDismiss, user: userEvent.setup() }
}

describe('LevelComplete', () => {
  afterEach(cleanup)

  it('names the level, counts its places and continues to the next level', async () => {
    const { onContinue, onDismiss, user } = renderPanel({ nextTitle: 'Level B' })
    const panel = screen.getByRole('region', { name: "You've completed the Level A level" })
    expect(within(panel).getByText('Level complete')).toBeTruthy()
    expect(panel.querySelector('.level-complete__count')?.textContent).toBe('3 places explored')

    await user.click(within(panel).getByRole('button', { name: 'Continue to Level B' }))
    expect(onContinue).toHaveBeenCalledOnce()
    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('after the last level, says every level is finished and offers no next level', () => {
    renderPanel({ places: 1 })
    const panel = screen.getByRole('region', { name: 'You finished every level' })
    expect(panel.textContent).toContain('The Level A level was the last one.')
    expect(panel.querySelector('.level-complete__count')?.textContent).toBe('1 place explored')
    expect(within(panel).queryByRole('button', { name: /^Continue/ })).toBeNull()
    expect(within(panel).getAllByRole('button').map((b) => b.textContent)).toEqual(['Back to the map'])
  })

  it.each([
    ['Level B', 'Stay on this map'],
    [undefined, 'Back to the map'],
  ])('with next level %s, closes with %s', async (nextTitle, label) => {
    const { onContinue, onDismiss, user } = renderPanel({ nextTitle })
    await user.click(screen.getByRole('button', { name: label }))
    expect(onDismiss).toHaveBeenCalledOnce()
    expect(onContinue).not.toHaveBeenCalled()
  })
})
