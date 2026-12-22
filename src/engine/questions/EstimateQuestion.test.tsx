import { cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { EstimateQuestion } from '../types'
import { button, renderChallenge, statusText, tripToStory } from './testUtils'

const question: EstimateQuestion = {
  id: 'q-est',
  type: 'estimate',
  prompt: 'How far round is the Earth?',
  min: 0,
  max: 80000,
  step: 1000,
  answer: 40000,
  tolerance: 4000,
  unit: 'km',
  hint: 'Hint E',
  explanation: 'Because E',
}

const slider = () => screen.getByRole('slider', { name: 'How far round is the Earth?' }) as HTMLInputElement
const slideTo = (value: number) => fireEvent.change(slider(), { target: { value: String(value) } })

afterEach(cleanup)

describe('EstimateQuestion', () => {
  it('shows a slider over the range, its value and unit large, starting off the answer', async () => {
    await renderChallenge(question)
    expect(slider().min).toBe('0')
    expect(slider().max).toBe('80000')
    expect(slider().step).toBe('1000')
    // The middle (40,000 km) would already be right, so it starts at an end.
    expect(slider().value).toBe('80000')
    expect(slider().getAttribute('aria-valuetext')).toBe('80,000 km')
    slideTo(23000)
    expect(screen.getByText('23,000 km', { selector: '.estimate-question__value' })).toBeTruthy()
    expect(slider().getAttribute('aria-valuetext')).toBe('23,000 km')
  })

  it('checks from the keyboard: Tab from the slider to Check, then Enter', async () => {
    const { user } = await renderChallenge(question)
    slider().focus()
    slideTo(20000)
    await user.tab()
    expect(document.activeElement).toBe(button('Check'))
    await user.keyboard('{Enter}')
    expect(statusText()).toBe('Not quite, try again.')
    // Focus goes back to the slider for the second try.
    expect(document.activeElement).toBe(slider())
  })

  it('is wrong outside the tolerance: hint, a mark on the track, and no second check of the same value', async () => {
    const { user, onComplete } = await renderChallenge(question)
    slideTo(35000)
    await user.click(button('Check'))
    expect(statusText()).toBe('Not quite, try again.')
    expect(screen.getByText('Hint: Hint E')).toBeTruthy()
    expect(document.querySelectorAll('.estimate-question__mark[data-kind="wrong"]')).toHaveLength(1)
    expect(button('Check').disabled).toBe(true)
    expect(onComplete).not.toHaveBeenCalled()
    slideTo(36000)
    expect(button('Check').disabled).toBe(false)
  })

  it('is right within the tolerance and shows where the answer was', async () => {
    const { user, onComplete } = await renderChallenge(question)
    slideTo(44000)
    await user.click(button('Check'))
    expect(statusText()).toBe('Correct!')
    expect(onComplete).toHaveBeenCalledWith('geo')
    expect(screen.getByText(/The answer:/).textContent).toBe('The answer: 40,000 km. Anything from 36,000 km to 44,000 km counted.')
  })

  it('names no range when only the answer itself counts', async () => {
    const { user } = await renderChallenge({ ...question, tolerance: 500 })
    slideTo(40000)
    await user.click(button('Check'))
    expect(statusText()).toBe('Correct!')
    expect(screen.getByText(/The answer:/).textContent).toBe('The answer: 40,000 km')
    expect(document.querySelector('.estimate-question__mark[data-kind="answer"]')).toBeTruthy()
    expect(slider().disabled).toBe(true)
    expect(screen.queryByRole('button', { name: 'Check' })).toBeNull()
  })

  it('keeps the value checked after a trip back to the story', async () => {
    const { user } = await renderChallenge(question)
    slideTo(23000)
    await user.click(button('Check'))
    await tripToStory(user)
    expect(slider().value).toBe('23000')
    slideTo(41000)
    await user.click(button('Check'))
    await tripToStory(user)
    expect(slider().value).toBe('41000')
    expect(screen.getByText(/The answer:/)).toBeTruthy()
  })

  it('fails after two wrong checks and locks the slider, without giving the answer away', async () => {
    const { user, onFail } = await renderChallenge(question)
    slideTo(10000)
    await user.click(button('Check'))
    slideTo(70000)
    await user.click(button('Check'))
    expect(statusText()).toBe('No tries left.')
    expect(onFail).toHaveBeenCalledExactlyOnceWith('q-est')
    expect(slider().disabled).toBe(true)
    expect(screen.queryByText(/The answer:/)).toBeNull()
    expect(document.querySelectorAll('.estimate-question__mark[data-kind="wrong"]')).toHaveLength(2)
  })
})
