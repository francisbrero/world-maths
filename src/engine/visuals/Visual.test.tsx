import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { explorables, type ExplorableProps } from '../explorables'
import type { Visual as VisualData } from '../types'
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
    expect(screen.getByText('x² + 10x = 39')).toBeTruthy()
    expect(screen.getByText('A square and ten roots')).toBeTruthy()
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
