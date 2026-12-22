import { cleanup, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { FillQuestion } from '../types'
import { button, renderChallenge, statusText, tripToStory } from './testUtils'

const question: FillQuestion = {
  id: 'q-fill',
  type: 'fill',
  prompt: 'What is 1,30 in base 10?',
  answer: '90',
  hint: 'Hint F',
  explanation: 'Because F',
}

const input = () => screen.getByRole('textbox', { name: question.prompt }) as HTMLInputElement

afterEach(cleanup)

describe('FillQuestion', () => {
  it('asks for a number on a number pad, and for words on a keyboard', async () => {
    await renderChallenge(question)
    expect(input().inputMode).toBe('decimal')
    cleanup()
    await renderChallenge({ ...question, prompt: 'Who?', answer: 'Euclid' })
    expect((screen.getByRole('textbox', { name: 'Who?' }) as HTMLInputElement).inputMode).toBe('text')
    cleanup()
    // The decimal pad has no minus key.
    await renderChallenge({ ...question, prompt: 'Below zero?', answer: '-3' })
    expect((screen.getByRole('textbox', { name: 'Below zero?' }) as HTMLInputElement).inputMode).toBe('text')
  })

  it('submits with Enter, and ignores Enter on an empty field', async () => {
    const { user, onComplete } = await renderChallenge(question)
    input().focus()
    await user.keyboard('{Enter}')
    expect(statusText()).toBe('')
    await user.keyboard('  90.0 {Enter}')
    expect(statusText()).toBe('Correct!')
    expect(onComplete).toHaveBeenCalledWith('geo')
    expect(screen.getByText('Because F')).toBeTruthy()
    expect(input().disabled).toBe(true)
  })

  it('is wrong on a wrong answer: hint, the text selected for the next try, and no second check of the same answer', async () => {
    const { user, onComplete } = await renderChallenge(question)
    await user.type(input(), '60{Enter}')
    expect(statusText()).toBe('Not quite, try again.')
    expect(screen.getByText('Hint: Hint F')).toBeTruthy()
    expect(input().getAttribute('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(input())
    expect([input().selectionStart, input().selectionEnd]).toEqual([0, 2])
    // 60.0 is the same number as 60: it can't be checked again.
    await user.keyboard('60.0')
    expect(button('Check').disabled).toBe(true)
    await user.keyboard('{Enter}')
    expect(statusText()).toBe('Not quite, try again.')
    await user.clear(input())
    await user.keyboard('90{Enter}')
    expect(statusText()).toBe('Correct!')
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('accepts an accept alternative, ignoring case', async () => {
    const { user } = await renderChallenge({ ...question, answer: 'Leonardo of Pisa', accept: ['Fibonacci'] })
    await user.type(input(), 'FIBONACCI{Enter}')
    expect(statusText()).toBe('Correct!')
  })

  it('keeps the text checked after a trip back to the story', async () => {
    const { user } = await renderChallenge(question)
    await user.type(input(), '60{Enter}')
    await tripToStory(user)
    expect(input().value).toBe('60')
    await user.clear(input())
    await user.type(input(), '90{Enter}')
    await tripToStory(user)
    expect(input().value).toBe('90')
  })

  it('starts with an empty field on Try again in a pool of 1', async () => {
    const { user } = await renderChallenge(question)
    await user.type(input(), '60{Enter}')
    await user.keyboard('61{Enter}')
    await user.click(button('Try again'))
    expect(input().value).toBe('')
    expect(input().disabled).toBe(false)
    expect(statusText()).toBe('')
  })

  it('fails after two wrong answers and locks the field', async () => {
    const { user, onFail } = await renderChallenge(question)
    await user.type(input(), '60{Enter}')
    await user.keyboard('91{Enter}')
    expect(statusText()).toBe('No tries left.')
    expect(onFail).toHaveBeenCalledExactlyOnceWith('q-fill')
    expect(input().disabled).toBe(true)
    expect(screen.queryByRole('button', { name: 'Check' })).toBeNull()
  })
})
