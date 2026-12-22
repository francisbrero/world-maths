import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Header, LevelHeading } from './Header'
import { placesText } from './places'

const menuButton = () => screen.getByRole('button', { name: 'Menu' })

describe('placesText', () => {
  it('counts done places out of the level, singular for a one-place level', () => {
    expect(placesText(2, 6)).toBe('2 of 6 places')
    expect(placesText(0, 1)).toBe('0 of 1 place')
  })
})

describe('Header', () => {
  afterEach(cleanup)

  it('shows the game title and the progress in the level on screen', () => {
    render(<Header done={2} total={6} onReset={() => {}} />)
    expect(screen.getByRole('heading', { level: 1, name: 'World Maths' })).toBeTruthy()
    expect(screen.getByText('2 of 6 places')).toBeTruthy()
  })

  it('keeps Reset progress in a menu, closed at first', async () => {
    const user = userEvent.setup()
    render(<Header done={0} total={6} onReset={() => {}} />)
    expect(screen.queryByRole('button', { name: 'Reset progress' })).toBeNull()
    expect(menuButton().getAttribute('aria-expanded')).toBe('false')

    await user.click(menuButton())
    expect(menuButton().getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('button', { name: 'Reset progress' })).toBeTruthy()
    await user.click(menuButton())
    expect(screen.queryByRole('button', { name: 'Reset progress' })).toBeNull()
  })

  it('asks before resetting: Cancel keeps progress, Reset wipes it', async () => {
    const onReset = vi.fn()
    const user = userEvent.setup()
    render(<Header done={3} total={6} onReset={onReset} />)

    await user.click(menuButton())
    await user.click(screen.getByRole('button', { name: 'Reset progress' }))
    expect(screen.getByRole('alertdialog', { name: 'Reset all progress?' })).toBeTruthy()
    expect(onReset).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }))

    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(onReset).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(menuButton())

    await user.click(menuButton())
    await user.click(screen.getByRole('button', { name: 'Reset progress' }))
    expect(screen.getByRole('button', { name: 'Reset' }).dataset.variant).toBe('danger')
    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(onReset).toHaveBeenCalledOnce()
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('closes the menu on Escape, a click outside or a tab out of it, without resetting', async () => {
    const onReset = vi.fn()
    const user = userEvent.setup()
    render(
      <>
        <Header done={0} total={6} onReset={onReset} />
        <button type="button">After</button>
      </>,
    )

    await user.click(menuButton())
    await user.click(screen.getByRole('button', { name: 'Reset progress' }))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(document.activeElement).toBe(menuButton())

    await user.click(menuButton())
    await user.click(screen.getByRole('heading', { name: 'World Maths' }))
    expect(screen.queryByRole('button', { name: 'Reset progress' })).toBeNull()

    await user.click(menuButton())
    await user.click(screen.getByRole('button', { name: 'Reset progress' }))
    await user.tab()
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(onReset).not.toHaveBeenCalled()
  })
})

describe('LevelHeading', () => {
  afterEach(cleanup)

  it('shows the level title, its period and a progress bar of the places done', () => {
    render(<LevelHeading title="Era one" period="Period one" done={2} total={6} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Era one' })).toBeTruthy()
    expect(screen.getByText('Period one')).toBeTruthy()
    const bar = screen.getByRole('progressbar', { name: 'Level progress' })
    expect(bar.getAttribute('aria-valuenow')).toBe('2')
    expect(bar.getAttribute('aria-valuemax')).toBe('6')
    expect(bar.getAttribute('aria-valuetext')).toBe('2 of 6 places')
  })
})
