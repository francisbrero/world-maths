import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { OrderQuestion } from '../types'
import { button, renderChallenge, statusText, tripToStory } from './testUtils'

const question: OrderQuestion = {
  id: 'q-order',
  type: 'order',
  prompt: 'Oldest first',
  items: ['Euclid', 'Brahmagupta', 'Fibonacci', 'Euler'],
  hint: 'Hint O',
  explanation: 'Because O',
}

const shown = () => within(screen.getByRole('list', { name: 'Oldest first' })).getAllByRole('listitem').map((li) => li.querySelector('.order-question__text')!.textContent!)

/** Puts the list in `target` order with the Move up buttons, by keyboard. */
async function arrange(user: Awaited<ReturnType<typeof renderChallenge>>['user'], target: string[]) {
  for (let i = 0; i < target.length; i++) {
    while (shown().indexOf(target[i]) > i) {
      button(`Move ${target[i]} up`).focus()
      await user.keyboard('{Enter}')
    }
  }
}

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('OrderQuestion', () => {
  it('shows the items shuffled, never already in order, named by the prompt', async () => {
    await renderChallenge(question)
    expect([...shown()].sort()).toEqual([...question.items].sort())
    expect(shown()).not.toEqual(question.items)
  })

  it('moves an item with Move up and Move down from the keyboard, keeping focus on it', async () => {
    const { user } = await renderChallenge(question)
    const [first, second] = shown()
    expect(button(`Move ${first} up`).disabled).toBe(true)
    button(`Move ${first} down`).focus()
    await user.keyboard('{Enter}')
    expect(shown().slice(0, 2)).toEqual([second, first])
    expect(document.activeElement).toBe(button(`Move ${first} down`))
    expect(screen.getByText(`${first}: position 2 of 4`)).toBeTruthy()

    await user.keyboard(' ')
    expect(shown()[2]).toBe(first)
    button(`Move ${first} up`).focus()
    await user.keyboard('{Enter}{Enter}')
    expect(shown()[0]).toBe(first)
    // At the top, Move up is disabled: focus goes to Move down.
    expect(document.activeElement).toBe(button(`Move ${first} down`))
  })

  it('is wrong when checked out of order: hint, and Check waits for a change', async () => {
    const { user, onComplete } = await renderChallenge(question)
    await user.click(button('Check'))
    expect(statusText()).toBe('Not quite, try again.')
    expect(screen.getByText('Hint: Hint O')).toBeTruthy()
    expect(onComplete).not.toHaveBeenCalled()
    // The same order can't be checked twice.
    expect(button('Check').disabled).toBe(true)
    const [first] = shown()
    await user.click(button(`Move ${first} down`))
    expect(button('Check').disabled).toBe(false)
  })

  it('is right when the whole sequence matches, then locks', async () => {
    const { user, onComplete } = await renderChallenge(question)
    await arrange(user, question.items)
    expect(shown()).toEqual(question.items)
    button('Check').focus()
    await user.keyboard('{Enter}')
    expect(statusText()).toBe('Correct!')
    expect(onComplete).toHaveBeenCalledWith('geo')
    expect(screen.getByText('Because O')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Check' })).toBeNull()
    expect(button('Move Euler up').disabled).toBe(true)
  })

  it('fails after two wrong checks and locks the list', async () => {
    const { user, onFail } = await renderChallenge(question)
    await user.click(button('Check'))
    // Move the top item down: a different order. Again if that happens to be the right one.
    const top = shown()[0]
    await user.click(button(`Move ${top} down`))
    if (shown().join() === question.items.join()) await user.click(button(`Move ${top} down`))
    await user.click(button('Check'))
    expect(statusText()).toBe('No tries left.')
    expect(onFail).toHaveBeenCalledExactlyOnceWith('q-order')
    expect(screen.queryByRole('button', { name: 'Check' })).toBeNull()
    for (const item of question.items) expect(button(`Move ${item} down`).disabled || button(`Move ${item} up`).disabled).toBe(true)
    expect(button('Try again')).toBeTruthy()
  })

  it('keeps the order checked after a trip back to the story', async () => {
    const { user } = await renderChallenge(question)
    const checked = shown()
    await user.click(button('Check'))
    await tripToStory(user)
    expect(shown()).toEqual(checked)
    expect(button('Check').disabled).toBe(true)

    await arrange(user, question.items)
    await user.click(button('Check'))
    await tripToStory(user)
    expect(shown()).toEqual(question.items)
  })

  it('reorders by dragging a row by its grip', async () => {
    await renderChallenge(question)
    const before = shown()
    // jsdom lays nothing out: give each row a 50px-tall box by its place in the list.
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const row = this.closest('li')
      const index = row ? [...row.parentElement!.children].indexOf(row) : 0
      const top = index * 50 + (row?.style.transform ? Number(/-?[\d.]+/.exec(row.style.transform)![0]) : 0)
      return { top, bottom: top + 50, height: 50, left: 0, right: 300, width: 300, x: 0, y: top, toJSON: () => ({}) } as DOMRect
    })
    const grip = () => screen.getAllByRole('listitem')[0].querySelector('.order-question__grip')!
    // The list captures the pointer, so the moves and the release arrive at the list.
    const list = screen.getByRole('list')
    fireEvent.pointerDown(grip(), { pointerId: 1, button: 0, clientY: 25 })
    fireEvent.pointerMove(list, { pointerId: 1, clientY: 60 })
    fireEvent.pointerMove(list, { pointerId: 1, clientY: 140 })
    fireEvent.pointerUp(list, { pointerId: 1, clientY: 140 })
    // The row's middle went from 25 to 140, past the middles of rows 2 (75) and 3 (125).
    expect(shown()).toEqual([before[1], before[2], before[0], before[3]])
    expect(screen.getAllByRole('listitem').every((li) => !li.style.transform)).toBe(true)
  })
})
