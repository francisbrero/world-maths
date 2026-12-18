import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { emptyProgress, type Progress } from './progress'
import { Timeline } from './Timeline'
import type { Level } from './types'

const level = (id: string, order: number): Level => ({
  id,
  order,
  title: `Era ${id}`,
  period: `Period ${id}`,
  map: 'modern-world',
  geographies: [
    {
      id: 'g',
      name: 'G',
      lat: 0,
      lon: 0,
      card: { title: 't', date: 'd', history: ['h'] },
      questions: [{ id: 'q', prompt: 'p', options: ['a', 'b'], answerIndex: 0 }],
    },
  ],
})
const levels = [level('one', 1), level('two', 2), level('three', 3)]
/** Level one complete, the player on level two, level three locked. */
const onTwo: Progress = { levelId: 'two', done: { one: ['g'] }, failed: {}, current: {} }

const stop = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement

describe('Timeline', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('shows one stop per level, in order, with its title, period and state', () => {
    render(<Timeline levels={levels} progress={onTwo} currentIndex={1} onSelect={() => {}} />)
    const names = screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'))
    expect(names).toEqual(['Era one, Period one (done)', 'Era two, Period two', 'Era three, Period three (locked)'])
    expect(screen.getByText('Era one')).toBeTruthy()
    expect(screen.getByText('Period one')).toBeTruthy()
  })

  it('highlights the current level', () => {
    render(<Timeline levels={levels} progress={onTwo} currentIndex={1} onSelect={() => {}} />)
    expect(stop('Era two, Period two').getAttribute('aria-current')).toBe('step')
    expect(stop('Era one, Period one (done)').getAttribute('aria-current')).toBeNull()
  })

  it('selecting a completed level calls onSelect with its index', async () => {
    const onSelect = vi.fn()
    render(<Timeline levels={levels} progress={onTwo} currentIndex={1} onSelect={onSelect} />)
    await userEvent.click(stop('Era one, Period one (done)'))
    expect(onSelect).toHaveBeenCalledExactlyOnceWith(0)
  })

  it('a locked level is disabled and cannot be selected', async () => {
    const onSelect = vi.fn()
    render(<Timeline levels={levels} progress={emptyProgress} currentIndex={0} onSelect={onSelect} />)
    const locked = stop('Era two, Period two (locked)')
    expect(locked.disabled).toBe(true)
    expect(screen.getAllByText('Locked')).toHaveLength(2)
    await userEvent.click(locked)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('scrolls the current stop to the middle of the timeline', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200)
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100)
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) {
      return Array.from(this.parentElement?.children ?? []).indexOf(this) * 100
    })
    const { container, rerender } = render(
      <Timeline levels={levels} progress={onTwo} currentIndex={0} onSelect={() => {}} />,
    )
    const list = container.querySelector('ol') as HTMLOListElement
    rerender(<Timeline levels={levels} progress={onTwo} currentIndex={1} onSelect={() => {}} />)
    // Stop 2 starts at 100 and is 100 wide; centred in a 200-wide view: 100 - (200 - 100) / 2.
    expect(list.scrollLeft).toBe(50)
  })

  it('turns a vertical mouse wheel into a sideways scroll while the timeline can move', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200)
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(300)
    const { container } = render(<Timeline levels={levels} progress={onTwo} currentIndex={0} onSelect={() => {}} />)
    const list = container.querySelector('ol') as HTMLOListElement
    list.scrollLeft = 0

    expect(fireEvent.wheel(list, { deltaY: 40 })).toBe(false)
    expect(list.scrollLeft).toBe(40)
    // Already at the start: the wheel scrolls the page instead.
    list.scrollLeft = 0
    expect(fireEvent.wheel(list, { deltaY: -40 })).toBe(true)
    expect(list.scrollLeft).toBe(0)
    // Already at the end (300 - 200): the same.
    list.scrollLeft = 100
    expect(fireEvent.wheel(list, { deltaY: 40 })).toBe(true)
    expect(list.scrollLeft).toBe(100)
  })
})
