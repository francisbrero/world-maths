import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { explorables, type ExplorableProps } from '../explorables'
import type { Visual as VisualData } from '../types'
import { textWidth } from './fit'
import { ARTIFACT_STYLES } from './validateVisual'
import { Visual } from './Visual'

const frame = (alt: string) => screen.getByRole('img', { name: alt })

describe('Visual', () => {
  afterEach(() => {
    cleanup()
    delete explorables['graph-walk']
  })

  it.each(ARTIFACT_STYLES)('draws a %s artifact with its title and lines lettered inside', (style) => {
    render(<Visual visual={{ kind: 'artifact', style, title: 'Problem 50', lines: ['A round field', '8 × 8 = 64'] }} alt={`A ${style}`} />)
    const visual = frame(`A ${style}`)
    expect(visual.dataset.kind).toBe('artifact')
    expect(visual.dataset.style).toBe(style)
    expect(visual.querySelector('svg')).not.toBeNull()
    expect(screen.getByText('Problem 50').closest('text')?.dataset.role).toBe('title')
    expect(screen.getByText('A round field').closest('text')?.dataset.role).toBe('line')
    expect(screen.getByText('8 × 8 = 64')).toBeTruthy()
  })

  it('letters an artifact with no title', () => {
    render(<Visual visual={{ kind: 'artifact', style: 'notebook', lines: ['only a line'] }} alt="A notebook" />)
    expect(screen.getByText('only a line').closest('text')?.dataset.role).toBe('line')
    expect(frame('A notebook').querySelector('[data-role="title"]')).toBeNull()
  })

  it('draws the same artifact the same way every time', () => {
    const visual: VisualData = { kind: 'artifact', style: 'papyrus', title: 'T', lines: ['a'] }
    const first = render(<Visual visual={visual} alt="one" />).container.innerHTML
    cleanup()
    const second = render(<Visual visual={visual} alt="one" />).container.innerHTML
    expect(second).toBe(first)
  })

  it('draws a portrait medallion with the name and years on its plate', () => {
    render(<Visual visual={{ kind: 'portrait', name: 'Emmy Noether', years: '1882–1935' }} alt="A medallion" />)
    expect(frame('A medallion').dataset.kind).toBe('portrait')
    expect(screen.getByText('EMMY NOETHER')).toBeTruthy()
    expect(screen.getByText('1882–1935')).toBeTruthy()
  })

  it('sets a long portrait name on two lines', () => {
    render(<Visual visual={{ kind: 'portrait', name: 'Muhammad ibn Musa al-Khwarizmi' }} alt="A medallion" />)
    expect(screen.getByText('MUHAMMAD IBN MUSA')).toBeTruthy()
    expect(screen.getByText('AL-KHWARIZMI')).toBeTruthy()
  })

  it('sets a formula with its caption', () => {
    render(<Visual visual={{ kind: 'formula', text: 'x² + 10x = 39', caption: 'A square and ten roots' }} alt="An equation" />)
    expect(frame('An equation').dataset.kind).toBe('formula')
    const text = frame('An equation').querySelector('.visual__formula-text')
    expect(text?.textContent).toBe('x2 + 10x = 39')
    expect(screen.getByText('A square and ten roots')).toBeTruthy()
  })

  it('raises superscripts and lowers subscripts in a formula and its caption, in the same font', () => {
    render(<Visual visual={{ kind: 'formula', text: 'xⁿ + yⁿ ≠ zⁿ', caption: 'with B₂ = 1/6' }} alt="Fermat" />)
    const visual = frame('Fermat')
    expect([...visual.querySelectorAll('.visual__formula-text .visual__script--super')].map((s) => s.textContent)).toEqual(['n', 'n', 'n'])
    expect(visual.querySelector('.visual__formula-text')?.textContent).toBe('xn + yn ≠ zn')
    expect(visual.querySelector('.visual__caption .visual__script--sub')?.textContent).toBe('2')
  })

  it('sets artifact superscripts as smaller raised tspans and returns to the baseline after', () => {
    render(<Visual visual={{ kind: 'artifact', style: 'blackboard', lines: ['a² + b² = c²', '2ⁿ⁻¹ and x₀ + 1'] }} alt="A board" />)
    const [first, second] = [...frame('A board').querySelectorAll('text')]
    const size = Number(first.getAttribute('font-size'))
    const supers = first.querySelectorAll('tspan[data-shift="super"]')
    expect([...supers].map((t) => t.textContent)).toEqual(['2', '2', '2'])
    expect(Number(supers[0].getAttribute('font-size'))).toBeCloseTo(size * 0.68, 1)
    expect(Number(supers[0].getAttribute('dy'))).toBeCloseTo(-0.4 * size, 1)
    // Every run's dy adds up to the baseline again before plain text goes on.
    const sum = (text: Element) => [...text.querySelectorAll('tspan')].reduce((total, t) => total + Number(t.getAttribute('dy') ?? 0), 0)
    expect(sum(first)).toBeCloseTo(-0.4 * size, 1) // ends on a superscript
    expect(second.textContent).toBe('2n−1 and x0 + 1')
    expect(second.querySelector('tspan[data-shift="super"]')?.textContent).toBe('n−1')
    expect(second.querySelector('tspan[data-shift="sub"]')?.textContent).toBe('0')
    expect(sum(second)).toBeCloseTo(0, 5)
  })

  // jsdom can't measure text: stand in for the browser with 1 em per character, drawn at the
  // element's font-size, or at `staleSize` while a CSS transition still holds an earlier size.
  function measureLikeABrowser(staleSize?: number) {
    const drawnSize = (element: Element) => staleSize ?? Number(element.getAttribute('font-size'))
    const proto = SVGElement.prototype as unknown as { getComputedTextLength?: () => number }
    proto.getComputedTextLength = function (this: SVGElement) {
      return (this.textContent ?? '').length * drawnSize(this)
    }
    const computed = window.getComputedStyle
    const style = vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) =>
      element.tagName === 'text' ? ({ fontSize: `${drawnSize(element)}px` } as CSSStyleDeclaration) : computed(element, pseudo),
    )
    return () => {
      delete proto.getComputedTextLength
      style.mockRestore()
    }
  }

  it.each([
    ['as drawn', undefined],
    ['while a transition still holds an earlier size', 20],
  ])('fits artifact lettering to the widths the browser measures, %s', (_, staleSize) => {
    const restore = measureLikeABrowser(staleSize)
    try {
      const line = 'MAXIMUM AND MINIMUM OF MOMENTUMS'
      render(<Visual visual={{ kind: 'artifact', style: 'tablet', title: 'Short', lines: [line, 'x'] }} alt="A tablet" />)
      const [title, first] = [...frame('A tablet').querySelectorAll('text')]
      // The tablet's box is 356 units wide: the 32-em line is set at 356 / 32.
      expect(Number(first.getAttribute('font-size'))).toBeCloseTo(356 / 32, 1)
      expect(Number(first.getAttribute('font-size')) * line.length).toBeLessThanOrEqual(356.01)
      expect(Number(title.getAttribute('font-size'))).toBeCloseTo((356 / 32) * 1.25, 1)
    } finally {
      restore()
    }
  })

  it('keeps the estimate where the browser cannot measure', () => {
    const line = 'MAXIMUM AND MINIMUM OF MOMENTUMS'
    render(<Visual visual={{ kind: 'artifact', style: 'tablet', lines: [line] }} alt="A tablet" />)
    const size = Number(frame('A tablet').querySelector('text')?.getAttribute('font-size'))
    expect(size).toBeCloseTo(356 / textWidth(line), 1)
  })

  it('sets a quote with who said it', () => {
    render(<Visual visual={{ kind: 'quote', text: 'A maker of patterns.', by: 'G. H. Hardy' }} alt="A quote" />)
    expect(frame('A quote').dataset.kind).toBe('quote')
    expect(screen.getByText('A maker of patterns.')).toBeTruthy()
    expect(screen.getByText('G. H. Hardy')).toBeTruthy()
  })

  it("draws a map inset of the place on its era's map", () => {
    render(<Visual visual={{ kind: 'map-inset' }} alt="Babylon on the map" place={{ mapId: 'ancient-world', lat: 32.54, lon: 44.42, name: 'Babylon' }} />)
    const visual = frame('Babylon on the map')
    expect(visual.dataset.kind).toBe('map-inset')
    expect(visual.querySelector('svg')?.dataset.theme).toBe('ancient')
    expect(visual.querySelector('.visual__map-land')?.getAttribute('d')).toMatch(/^M/)
    expect(visual.querySelector('.visual__map-dot')).not.toBeNull()
    expect(screen.getByText('Babylon')).toBeTruthy()
  })

  it('shows an empty frame for a map inset with no place, never a crash', () => {
    render(<Visual visual={{ kind: 'map-inset' }} alt="A map" />)
    expect(frame('A map').childElementCount).toBe(0)
  })

  it('draws a figure with the widget from the registry, in figure mode with its params', () => {
    explorables['graph-walk'] = {
      component: ({ mode, params }: ExplorableProps) => <p>{`${mode} with ${(params.nodes as unknown[]).length} nodes`}</p>,
      validate: () => null,
    }
    render(<Visual visual={{ kind: 'figure', widget: 'graph-walk', params: { nodes: [1, 2, 3] } }} alt="A graph" />)
    expect(frame('A graph').dataset.kind).toBe('figure')
    expect(screen.getByText('figure with 3 nodes')).toBeTruthy()
  })

  it('draws the placeholder for a widget not built yet', () => {
    render(<Visual visual={{ kind: 'figure', widget: 'graph-walk', params: {} }} alt="A graph" />)
    expect(screen.getByRole('img', { name: 'Interactive coming soon' }).dataset.mode).toBe('figure')
  })

  it('shows an empty frame for data that skipped validation, never a crash', () => {
    const bad = [
      { kind: 'photo' },
      { kind: 'artifact', style: 'stone', lines: ['a'] },
      { kind: 'artifact', style: 'notebook', lines: [] },
      { kind: 'artifact', style: 'notebook' },
    ] as unknown as VisualData[]
    for (const visual of bad) {
      render(<Visual visual={visual} alt="Unchecked" />)
      expect(frame('Unchecked').childElementCount).toBe(0)
      cleanup()
    }
    render(<Visual visual={{ kind: 'map-inset' }} alt="Unchecked" place={{ mapId: 'moon', lat: 0, lon: 0 }} />)
    expect(frame('Unchecked').childElementCount).toBe(0)
  })
})
