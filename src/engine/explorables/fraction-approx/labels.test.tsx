import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { FractionApprox } from './FractionApprox'
import { fitLabel, labelWidth, overlaps } from './labels'

afterEach(cleanup)

/** The chart is 440 units wide, and the y axis's tick labels end at x = 42. */
const CHART_W = 440
const TICKS_END = 42
/** Measured in Chrome: 355/113 is 46.8 units wide at 13px, so about 0.514 em a character. */
const MEASURED_EM = 46.8 / 13 / 7

function marks(container: HTMLElement) {
  return [...container.querySelectorAll('.fraction-approx__mark')].map((mark) => {
    const size = mark.getAttribute('data-kind') === 'current' ? 15 : 13
    const x = Number(mark.getAttribute('x'))
    const half = ((mark.textContent ?? '').length * MEASURED_EM * size) / 2
    return { text: mark.textContent, left: x - half, right: x + half }
  })
}

describe('fraction-approx chart labels', () => {
  it('moves a label in from either edge, and leaves one with room where it is', () => {
    expect(fitLabel(430, 60, 2, 438)).toBe(408)
    expect(fitLabel(5, 40, 2, 438)).toBe(22)
    expect(fitLabel(200, 60, 2, 438)).toBe(200)
    expect(fitLabel(200, 500, 2, 438)).toBe(220)
  })

  it('treats labels as overlapping only when they share width and height', () => {
    expect(overlaps({ x: 100, y: 50, width: 40 }, { x: 130, y: 50, width: 40 }, 15)).toBe(true)
    expect(overlaps({ x: 100, y: 50, width: 40 }, { x: 150, y: 50, width: 40 }, 15)).toBe(false)
    expect(overlaps({ x: 100, y: 50, width: 40 }, { x: 110, y: 90, width: 40 }, 15)).toBe(false)
  })

  it.each([
    ['a highlight', { target: 'pi', maxDenominator: 113, highlight: [[22, 7], [355, 113]] }, ['22/7', '355/113']],
    ['the current fraction', { target: 'pi', maxDenominator: 113, highlight: [[355, 113]] }, ['355/113']],
    ['a fraction at the left edge', { target: 'pi', maxDenominator: 113, highlight: [[3, 1]] }, ['3/1']],
    ['the content figure', { target: 'pi', maxDenominator: 120, highlight: [[355, 113]] }, ['355/113']],
  ])('keeps %s whole inside the chart when its denominator is at the end', (_, params, texts) => {
    const { container } = render(<FractionApprox params={params} mode="figure" />)
    const shown = marks(container)
    expect(shown.map((mark) => mark.text).sort()).toEqual([...texts].sort())
    for (const mark of shown) {
      expect(mark.left).toBeGreaterThan(TICKS_END)
      expect(mark.right).toBeLessThanOrEqual(CHART_W)
    }
  })

  it('estimates a label at least as wide as it measures', () => {
    expect(labelWidth('355/113', 13)).toBeGreaterThanOrEqual(46.8)
  })

  it('leaves a highlight unlabelled when its label would run into the current one', () => {
    // 22/7 is current; 44/14 is the same number, so its bar is as tall and 13 units away: its label would cover 22/7's.
    const { container } = render(
      <FractionApprox params={{ target: 'pi', maxDenominator: 200, highlight: [[22, 7], [44, 14]] }} mode="figure" />,
    )
    expect(marks(container).map((mark) => mark.text)).toEqual(['22/7'])
  })
})
