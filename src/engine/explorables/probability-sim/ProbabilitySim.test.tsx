import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExplorable } from '../index'
import { ProbabilitySim } from './ProbabilitySim'
import { readProbabilitySimParams, validateProbabilitySim } from './validate'

describe('validateProbabilitySim', () => {
  it('accepts each game and its optional params', () => {
    expect(validateProbabilitySim({ game: 'dice-sum' })).toBeNull()
    expect(validateProbabilitySim({ game: 'dice-sum', dice: 3, trials: 500 })).toBeNull()
    expect(validateProbabilitySim({ game: 'problem-of-points', target: 3, score: [2, 1], stake: 64 })).toBeNull()
    expect(validateProbabilitySim({ game: 'coin-runs', flips: 30 })).toBeNull()
  })

  it('rejects bad params', () => {
    expect(validateProbabilitySim({})).toMatch(/game must be/)
    expect(validateProbabilitySim({ game: 'roulette' })).toMatch(/game must be/)
    expect(validateProbabilitySim({ game: 'dice-sum', trials: 2.5 })).toMatch(/trials/)
    expect(validateProbabilitySim({ game: 'dice-sum', dice: 4 })).toMatch(/dice/)
    expect(validateProbabilitySim({ game: 'problem-of-points', score: [3, 1] })).toMatch(/score/)
    expect(validateProbabilitySim({ game: 'problem-of-points', target: 5, score: [4, 4] })).toBeNull()
    expect(validateProbabilitySim({ game: 'problem-of-points', stake: 0 })).toMatch(/stake/)
    expect(validateProbabilitySim({ game: 'coin-runs', flips: 100 })).toMatch(/flips/)
  })

  it('is registered', () => {
    expect(getExplorable('probability-sim').component).toBe(ProbabilitySim)
    expect(getExplorable('probability-sim').validate({ game: 'coin-runs' })).toBeNull()
  })

  it('reads defaults, and falls back to two dice for bad params', () => {
    expect(readProbabilitySimParams({ game: 'problem-of-points', target: 5 }).score).toEqual([4, 3])
    expect(readProbabilitySimParams({ game: 'x' }).game).toBe('dice-sum')
  })
})

describe('ProbabilitySim', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('draws the exact chances as a figure, with no controls', () => {
    render(<ProbabilitySim mode="figure" params={{ game: 'dice-sum' }} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('7: 1/6')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('puts the stake on its own line in a figure', () => {
    const { container } = render(<ProbabilitySim mode="figure" params={{ game: 'problem-of-points', stake: 64 }} />)
    const lines = [...container.querySelectorAll('.probability-sim__chart-title')].map((t) => t.textContent)
    expect(lines).toEqual(['First to 3, stopped at A 2, B 1', 'Fair split: A 3/4, B 1/4', 'Of 64: A 48, B 16'])
  })

  it('rolls the dice and counts the total, calling onInteract once', async () => {
    // Faces: 0.5 → 4, 0.3 → 2: a total of 6, whose exact chance is 5/36
    vi.spyOn(Math, 'random').mockReturnValueOnce(0.5).mockReturnValueOnce(0.3)
    const onInteract = vi.fn()
    render(<ProbabilitySim mode="interactive" params={{ game: 'dice-sum' }} onInteract={onInteract} />)
    await userEvent.click(screen.getByRole('button', { name: 'Roll the dice' }))
    expect(screen.getByText('= 6')).toBeTruthy()
    const live = document.querySelector('[aria-live="polite"]')?.textContent
    expect(live).toContain('1 roll. A total of 6 came up 1 time (100%); its exact chance is 5/36 ≈ 13.9%.')
    await userEvent.click(screen.getByRole('button', { name: 'Roll 1,000 times' }))
    expect(document.querySelector('[aria-live="polite"]')?.textContent).toMatch(/^1,001 rolls\. A total of 7/)
    expect(onInteract).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(document.querySelector('[aria-live="polite"]')?.textContent).toContain('No rolls yet')
  })

  it('plays the unfinished game out and states the fair split', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9) // B wins every round
    render(<ProbabilitySim mode="interactive" params={{ game: 'problem-of-points', stake: 64 }} />)
    await userEvent.click(screen.getByRole('button', { name: 'Play it out' }))
    expect(screen.getByText('B wins', { selector: 'li' })).toBeTruthy()
    expect(document.querySelector('[aria-live="polite"]')?.textContent).toBe(
      '1 game played out. A won 0 (0%). Fair split: A 3/4, B 1/4 (of 64: A 48, B 16).',
    )
  })

  it('flips coins and marks the longest run', async () => {
    // H H T T T H …: the run of three tails is the longest
    const seq = [0.1, 0.1, 0.9, 0.9, 0.9, 0.1, 0.9, 0.1]
    const spy = vi.spyOn(Math, 'random')
    seq.forEach((v) => spy.mockReturnValueOnce(v))
    render(<ProbabilitySim mode="interactive" params={{ game: 'coin-runs', flips: 8 }} />)
    await userEvent.click(screen.getByRole('button', { name: 'Flip 8 coins' }))
    const run = [...document.querySelectorAll('[data-run="true"]')].map((li) => li.textContent)
    expect(run).toEqual(['T', 'T', 'T'])
    expect(document.querySelector('[aria-live="polite"]')?.textContent).toContain('Longest run this time: 3 tails in a row.')
  })

  it('works from the keyboard', async () => {
    render(<ProbabilitySim mode="interactive" params={{ game: 'coin-runs' }} />)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    expect(document.querySelector('[aria-live="polite"]')?.textContent).toContain('Longest run this time')
  })
})
