import { describe, expect, it } from 'vitest'
import { letter, textWidth } from './fit'

const box = { x: 100, y: 50, w: 400, h: 300 }

describe('textWidth', () => {
  it('estimates wide letters wider than narrow ones', () => {
    expect(textWidth('')).toBe(0)
    expect(textWidth('MMM')).toBeGreaterThan(textWidth('mmm'))
    expect(textWidth('mmm')).toBeGreaterThan(textWidth('iii'))
    expect(textWidth('ab cd')).toBeCloseTo(textWidth('ab') + textWidth(' ') + textWidth('cd'))
  })

  it('counts superscripts and subscripts at their smaller size', () => {
    expect(textWidth('xⁿ')).toBeCloseTo(textWidth('x') + textWidth('n') * 0.68)
    expect(textWidth('x²')).toBeCloseTo(textWidth('x') + textWidth('2') * 0.68)
    expect(textWidth('B₂')).toBeCloseTo(textWidth('B') + textWidth('2') * 0.68)
  })
})

describe('letter', () => {
  it('sets short text at the largest size', () => {
    const { rows, size } = letter({ title: 'Hi', lines: ['one', 'two'] }, box, { maxSize: 30 })
    expect(size).toBe(30)
    expect(rows.map((r) => [r.text, r.role])).toEqual([
      ['Hi', 'title'],
      ['one', 'line'],
      ['two', 'line'],
    ])
    expect(rows[0].size).toBeCloseTo(37.5)
  })

  it('shrinks the lines so the longest fits the width', () => {
    const line = 'a much longer line of lettering here'
    const { rows, size } = letter({ lines: ['short', line] }, box, { maxSize: 30 })
    expect(size).toBeLessThan(30)
    expect(textWidth(line) * size).toBeCloseTo(box.w)
    expect(rows.every((r) => r.size === size)).toBe(true)
  })

  it('shrinks the lines so they all fit the height', () => {
    const lines = Array(8).fill('x')
    const { rows, size } = letter({ lines }, box, { maxSize: 60, lineHeight: 1.5 })
    expect(size * 1.5 * 8).toBeCloseTo(box.h)
    const last = rows[rows.length - 1]
    expect(last.y).toBeLessThanOrEqual(box.y + box.h)
    expect(rows[0].y).toBeGreaterThan(box.y)
  })

  it('shrinks a long title by itself and keeps it no smaller than needed', () => {
    const title = 'A title far too long for the box at its size'
    const { rows, size } = letter({ title, lines: ['x'] }, box, { maxSize: 30 })
    expect(size).toBe(30)
    expect(rows[0].size).toBeLessThan(30 * 1.25)
    expect(textWidth(title) * rows[0].size).toBeLessThan(box.w)
  })

  it('fits the widths the browser measured, wider or narrower than the estimate', () => {
    const line = 'MAXIMUM AND MINIMUM OF MOMENTUMS'
    // Measured wider than estimated: the type gets smaller, so the line still fits.
    const wide = letter({ lines: [line] }, box, { maxSize: 30, measure: () => 30 })
    expect(wide.size).toBeCloseTo(box.w / 30)
    // Measured narrower: larger, up to the largest size.
    const narrow = letter({ lines: [line] }, box, { maxSize: 30, measure: () => 20 })
    expect(narrow.size).toBeCloseTo(box.w / 20)
    expect(letter({ lines: [line] }, box, { maxSize: 15, measure: () => 20 }).size).toBe(15)
  })

  it('uses a measured title width as is, and the estimate for a line not measured yet', () => {
    const title = 'A TITLE OF WIDE CAPITALS'
    const measured = new Map([[title, 25]])
    const { rows, size } = letter({ title, lines: ['abc'] }, box, { maxSize: 30, measure: (text) => measured.get(text) })
    expect(size).toBe(30)
    expect(rows[0].size).toBeCloseTo(box.w / 25)
    const line = 'a much longer line of lettering here'
    expect(letter({ lines: [line] }, box, { maxSize: 30, measure: () => undefined }).size).toBeCloseTo(box.w / textWidth(line))
  })

  it('centres the block, or starts it at the top left', () => {
    const middle = letter({ lines: ['x'] }, box, { maxSize: 20 })
    expect(middle.rows[0].x).toBe(300)
    expect(middle.rows[0].y).toBeGreaterThan(190)
    expect(middle.rows[0].y).toBeLessThan(220)
    const top = letter({ lines: ['x'] }, box, { maxSize: 20, align: 'start', valign: 'top' })
    expect(top.rows[0].x).toBe(100)
    expect(top.rows[0].y).toBeLessThan(80)
  })

  it('puts each row below the one before', () => {
    const { rows } = letter({ title: 'T', lines: ['a', 'b', 'c'] }, box, { maxSize: 20 })
    for (let i = 1; i < rows.length; i++) expect(rows[i].y).toBeGreaterThan(rows[i - 1].y)
  })
})
