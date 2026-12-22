import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getExplorable } from '../index'
import { validateSymmetryShuffle } from './params'
import { SymmetryShuffle } from './SymmetryShuffle'

afterEach(cleanup)

const status = () => document.querySelector('.symmetry__status')?.textContent
const foundCount = () => document.querySelector('.symmetry__found-title strong')?.textContent

describe('symmetry-shuffle params', () => {
  it('accepts the three shapes, and n for the roots', () => {
    expect(validateSymmetryShuffle({ shape: 'triangle' })).toBeNull()
    expect(validateSymmetryShuffle({ shape: 'square' })).toBeNull()
    expect(validateSymmetryShuffle({ shape: 'roots-of-unity' })).toBeNull()
    expect(validateSymmetryShuffle({ shape: 'roots-of-unity', n: 8 })).toBeNull()
  })

  it('rejects an unknown shape or a bad n', () => {
    expect(validateSymmetryShuffle({})).toMatch(/shape/)
    expect(validateSymmetryShuffle({ shape: 'hexagon' })).toMatch(/shape/)
    expect(validateSymmetryShuffle({ shape: 'square', n: 4 })).toMatch(/only for roots-of-unity/)
    expect(validateSymmetryShuffle({ shape: 'roots-of-unity', n: 2 })).toMatch(/3 to 12/)
    expect(validateSymmetryShuffle({ shape: 'roots-of-unity', n: 13 })).toMatch(/3 to 12/)
  })

  it('is registered under its kind', () => {
    expect(getExplorable('symmetry-shuffle').component).toBe(SymmetryShuffle)
  })
})

describe('SymmetryShuffle, figure mode', () => {
  it('draws the shape with its mirror lines and turn, and no controls', () => {
    render(<SymmetryShuffle mode="figure" params={{ shape: 'triangle' }} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      'A triangle with corners numbered 1, 2, 3, its 3 mirror lines and its turn of 120°: 6 symmetries in all.',
    )
    expect(document.querySelectorAll('.symmetry__mirror')).toHaveLength(3)
    // The turn arrow sweeps exactly one turn: its chord subtends 120° at the centre.
    const d = document.querySelector('.symmetry__arrow')!.getAttribute('d')!
    const [x1, y1, , , , , , x2, y2] = d.replace(/[MA]/g, ' ').trim().split(/\s+/).map(Number)
    const angle = (x: number, y: number) => Math.atan2(x - 150, -(y - 150))
    expect(((angle(x2, y2) - angle(x1, y1)) * 180) / Math.PI).toBeCloseTo(120, 1)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('draws the roots with arrows for ζ → ζ²', () => {
    render(<SymmetryShuffle mode="figure" params={{ shape: 'roots-of-unity' }} />)
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      'The 5 roots of x to the power 5 equals 1 on a circle, with arrows for the move ζ → ζ².',
    )
    expect(document.querySelectorAll('.symmetry__arrow')).toHaveLength(4)
  })
})

describe('SymmetryShuffle, interactive mode', () => {
  it('turns and flips the triangle, naming the single move it all adds up to', async () => {
    const onInteract = vi.fn()
    render(<SymmetryShuffle mode="interactive" params={{ shape: 'triangle' }} onInteract={onInteract} />)
    expect(status()).toBe('Pick a move.')
    expect(foundCount()).toBe('1 of 6')
    const turn = screen.getByRole('button', { name: 'Turn 120° clockwise' })
    const flip = screen.getByRole('button', { name: 'Flip across the vertical axis' })
    await userEvent.click(turn)
    expect(status()).toBe('After 1 move: the same as a 120° turn.')
    await userEvent.click(flip)
    expect(status()).toBe('After 2 moves: the same as a flip across the line through the bottom-right corner.')
    await userEvent.click(flip)
    await userEvent.click(turn)
    await userEvent.click(turn)
    expect(status()).toBe('After 5 moves: the same as no move at all.')
    expect(onInteract).toHaveBeenCalledTimes(1)
  })

  it('counts the arrangements found and says when all 6 are there', async () => {
    render(<SymmetryShuffle mode="interactive" params={{ shape: 'triangle' }} />)
    const turn = screen.getByRole('button', { name: 'Turn 120° clockwise' })
    const flip = screen.getByRole('button', { name: 'Flip across the vertical axis' })
    await userEvent.click(turn)
    await userEvent.click(turn)
    expect(foundCount()).toBe('3 of 6')
    expect(screen.queryByText(/All 6 found/)).toBeNull()
    await userEvent.click(flip)
    await userEvent.click(turn)
    await userEvent.click(turn)
    expect(foundCount()).toBe('6 of 6')
    expect(screen.getByText('All 6 found: combining moves never makes a new one.')).toBeTruthy()
    // More moves never find a seventh.
    await userEvent.click(flip)
    await userEvent.click(turn)
    expect(foundCount()).toBe('6 of 6')
  })

  it('moves the tokens: after a turn, corner 1 sits where corner 2 was', async () => {
    render(<SymmetryShuffle mode="interactive" params={{ shape: 'square' }} />)
    const tokens = () => [...document.querySelectorAll<SVGGElement>('.symmetry__token')].map((t) => t.style.transform)
    const start = tokens()
    await userEvent.click(screen.getByRole('button', { name: 'Turn 90° clockwise' }))
    expect(tokens()[0]).toBe(start[1])
    expect(tokens()[3]).toBe(start[0])
  })

  it('starts again without forgetting what was found', async () => {
    render(<SymmetryShuffle mode="interactive" params={{ shape: 'square' }} />)
    await userEvent.click(screen.getByRole('button', { name: 'Flip across the vertical axis' }))
    await userEvent.click(screen.getByRole('button', { name: 'Start again' }))
    expect(status()).toBe('Pick a move.')
    expect(foundCount()).toBe('2 of 8')
    expect(screen.getByRole('button', { name: 'Start again' })).toHaveProperty('disabled', true)
  })

  it('swaps the roots of x⁵ = 1', async () => {
    render(<SymmetryShuffle mode="interactive" params={{ shape: 'roots-of-unity' }} />)
    const square = screen.getByRole('button', { name: 'Send ζ to ζ to the power 2' })
    await userEvent.click(square)
    await userEvent.click(square)
    expect(status()).toBe('After 2 moves: the same as the move ζ → ζ⁴, the mirror image across the horizontal axis.')
    expect(foundCount()).toBe('3 of 4')
  })
})
