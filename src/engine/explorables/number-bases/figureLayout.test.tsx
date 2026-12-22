import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { figureLayout, FIGURE_H, FIGURE_W, places } from './figureLayout'
import { GLYPH_H } from './glyphs'
import type { NumberSystem } from './maths'
import { NumberBases } from './NumberBases'

afterEach(cleanup)

/** Where a numeral is actually drawn: a text's x and middle, or a glyph group's translated, scaled box centre. */
function centre(place: Element): number[] {
  const text = place.querySelector('text')
  if (text) {
    const size = parseFloat((text as SVGTextElement).style.fontSize)
    return [Number(text.getAttribute('x')), Number(text.getAttribute('y')) - (size * 0.7) / 2]
  }
  const group = place.querySelector(':scope > g')!
  const [, tx, ty, s] = group.getAttribute('transform')!.match(/translate\(([-\d.e]+) ([-\d.e]+)\) scale\(([-\d.e]+)\)/)!.map(Number)
  // The glyph's own width: its drawn content, measured from the glyph helpers.
  const width = Number(place.getAttribute('data-width'))
  return [tx + (width * s) / 2, ty + (GLYPH_H * s) / 2]
}

/** The hotspot formula docs/game-cards.md gives, in percent of the frame. */
function documented(i: number, k: number, j: number, m: number) {
  const c = Math.min(96, 392 / m)
  return { x: (576 - (j + 0.5) * c) / 6, y: (20 + ((i + 0.5) * 360) / k) / 4 }
}

describe('number-bases figure layout', () => {
  it('draws on the 600 x 400 grid the hotspot formula in docs/game-cards.md assumes', () => {
    const { container } = render(<NumberBases params={{ systems: ['babylonian', 'hindu-arabic'], start: 3661 }} mode="figure" />)
    expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 600 400')
  })

  it.each<[NumberSystem[], number]>([
    [['babylonian', 'hindu-arabic'], 3661],
    [['roman', 'hindu-arabic'], 1202],
    [['egyptian', 'babylonian', 'hindu-arabic'], 87],
    [['babylonian', 'egyptian', 'roman', 'hindu-arabic', 'binary'], 3661],
    [['hindu-arabic'], 9_999_999],
  ])('puts every numeral of %j for %i where the documented formula says', (systems, n) => {
    const { container } = render(<NumberBases params={{ systems, start: n, max: 9_999_999 }} mode="figure" />)
    const drawn = [...container.querySelectorAll('.number-bases__fig-place')].map(centre)
    const expected = figureLayout(systems, n).flatMap((row, i) =>
      row.numerals.flatMap(({ place }, index) => {
        if (place.kind === 'empty') return []
        const m = row.numerals.length
        const { x, y } = documented(i, systems.length, m - 1 - index, m)
        return [[(x * FIGURE_W) / 100, (y * FIGURE_H) / 100]]
      }),
    )
    expect(drawn).toHaveLength(expected.length)
    drawn.forEach(([x, y], k) => {
      expect(x).toBeCloseTo(expected[k][0], 3)
      expect(y).toBeCloseTo(expected[k][1], 3)
    })
  })

  it('gives each numeral a column at least 44px wide on a 358px phone frame, up to five numerals in a row', () => {
    for (const [systems, n] of [
      [['babylonian', 'egyptian', 'roman', 'hindu-arabic'], 3661],
      [['babylonian', 'egyptian', 'hindu-arabic'], 99_999],
      [['binary'], 31],
    ] as [NumberSystem[], number][]) {
      for (const row of figureLayout(systems, n)) {
        expect((row.column / FIGURE_W) * 358).toBeGreaterThanOrEqual(44)
        // Neighbouring columns don't overlap a 44px target either.
        row.numerals.slice(1).forEach((numeral, j) => expect(((numeral.x - row.numerals[j].x) / FIGURE_W) * 358).toBeGreaterThanOrEqual(44))
      }
    }
  })

  it('lines Egyptian and Roman numerals up with the digits, one column per power of ten', () => {
    const rows = figureLayout(['roman', 'egyptian', 'hindu-arabic'], 1202)
    expect(places('roman', 1202)).toEqual([{ kind: 'text', text: 'M' }, { kind: 'text', text: 'CC' }, { kind: 'empty' }, { kind: 'text', text: 'II' }])
    expect(places('egyptian', 1202).map((p) => p.kind)).toEqual(['egyptian', 'egyptian', 'empty', 'egyptian'])
    const xs = rows.map((row) => row.numerals.map((numeral) => numeral.x))
    expect(xs[0]).toEqual(xs[2])
    expect(xs[1]).toEqual(xs[2])
  })

  it('packs rows of six or more numerals tighter than a 44px target, as the docs warn', () => {
    const [binary] = figureLayout(['binary'], 3661)
    expect(binary.numerals).toHaveLength(12)
    expect((binary.column / FIGURE_W) * 358).toBeLessThan(44)
  })

  it('writes a dash in the ones column for a Roman numeral past 3999', () => {
    expect(places('roman', 4000)).toEqual([{ kind: 'text', text: '—' }])
  })

  it('keeps the empty base-60 place as a column of its own', () => {
    // 7202 = 2 × 3600 + 0 × 60 + 2.
    expect(places('babylonian', 7202)).toEqual([
      { kind: 'babylonian', digit: 2, power: 2 },
      { kind: 'babylonian', digit: 0, power: 1 },
      { kind: 'babylonian', digit: 2, power: 0 },
    ])
    const { container } = render(<NumberBases params={{ systems: ['babylonian'], start: 7202 }} mode="figure" />)
    expect(container.querySelectorAll('.number-bases__fig-place')).toHaveLength(3)
    expect(container.querySelectorAll('.number-bases__empty')).toHaveLength(1)
  })
})
