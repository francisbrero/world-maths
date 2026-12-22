import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatAngle, formatHalfChord, halfChord, isStep, readParams, tableAngles } from './maths'
import { UnitCircle } from './UnitCircle'
import { validate } from './validate'

describe('unit-circle maths', () => {
  it('builds the table every step up to 90°', () => {
    expect(tableAngles(15)).toEqual([15, 30, 45, 60, 75, 90])
    const fine = tableAngles(3.75)
    expect(fine).toHaveLength(24)
    expect(fine[0]).toBe(3.75)
    expect(fine[7]).toBe(30)
    expect(fine[23]).toBe(90)
  })

  it('takes the half-chord as R sin θ', () => {
    expect(formatHalfChord(halfChord(30))).toBe('0.5000')
    expect(formatHalfChord(halfChord(45))).toBe('0.7071')
    expect(formatHalfChord(halfChord(60))).toBe('0.8660')
    expect(halfChord(90)).toBe(1)
    // The half-chord is half of the chord under twice the angle, whose length
    // the law of cosines gives without any sine: chord² = 2R² − 2R² cos 2θ.
    for (const a of tableAngles(3.75)) {
      const chord = Math.sqrt(2 - 2 * Math.cos((2 * a * Math.PI) / 180))
      expect(halfChord(a)).toBeCloseTo(chord / 2, 12)
    }
  })

  it('rounds to whole numbers for a big radius', () => {
    const values = tableAngles(3.75).map((a) => formatHalfChord(halfChord(a, 3438), 3438))
    expect(values.slice(0, 4)).toEqual(['225', '449', '671', '890'])
    expect(values[7]).toBe('1719')
    expect(values[11]).toBe('2431')
    expect(values[23]).toBe('3438')
  })

  it('writes angles in degrees and minutes', () => {
    expect(formatAngle(3.75)).toBe('3°45′')
    expect(formatAngle(90)).toBe('90°')
    expect(formatAngle(7.5)).toBe('7°30′')
    expect(formatAngle(1 / 3)).toBe('0°20′')
    expect(formatAngle(0.01)).toBe('0°0′36″')
  })

  it('accepts only steps that divide 90° into whole rows', () => {
    expect(isStep(3.75)).toBe(true)
    expect(isStep(15)).toBe(true)
    expect(isStep(7)).toBe(false)
    expect(isStep(0.5)).toBe(false) // 180 rows: too long a table
    expect(readParams({})).toEqual({ showTable: false, step: 15, radius: 1, angle: 30 })
    expect(readParams({ stepDegrees: 3.75, angle: 31 })).toMatchObject({ angle: 30 })
  })
})

describe('unit-circle validate', () => {
  it('accepts the catalogue params', () => {
    expect(validate({})).toBeNull()
    expect(validate({ showTable: true, stepDegrees: 3.75, radius: 3438 })).toBeNull()
    expect(validate({ stepDegrees: 15, angle: 45 })).toBeNull()
  })

  it('rejects bad params', () => {
    expect(validate({ showTable: 'yes' })).toMatch(/showTable/)
    expect(validate({ stepDegrees: 7 })).toMatch(/stepDegrees/)
    expect(validate({ radius: 0 })).toMatch(/radius/)
    expect(validate({ stepDegrees: 15, angle: 40 })).toMatch(/angle/)
    expect(validate({ angle: 120 })).toMatch(/angle/)
  })
})

describe('UnitCircle', () => {
  afterEach(cleanup)

  it('turns with the slider, fills the table and calls onInteract once', () => {
    const onInteract = vi.fn()
    render(<UnitCircle params={{ showTable: true, stepDegrees: 15 }} mode="interactive" onInteract={onInteract} />)
    const table = screen.getByRole('region', { name: 'Sine table' })
    expect(within(table).getByText('Table of sin θ: 1 of 6 filled')).toBeTruthy()
    const slider = screen.getByRole('slider', { name: 'Angle' })
    fireEvent.change(slider, { target: { value: '45' } })
    expect(onInteract).toHaveBeenCalledTimes(1)
    fireEvent.change(slider, { target: { value: '60' } })
    expect(onInteract).toHaveBeenCalledTimes(1)
    expect(within(table).getByText('Table of sin θ: 3 of 6 filled')).toBeTruthy()
    expect(within(table).getByText('0.7071')).toBeTruthy()
    expect(screen.getByText('60°: sin θ is 0.8660. Table: 3 of 6 filled.')).toBeTruthy()
  })

  it('steps with buttons and stops at 0° and 90°', () => {
    render(<UnitCircle params={{ stepDegrees: 30 }} mode="interactive" />)
    fireEvent.click(screen.getByRole('button', { name: 'Larger angle' }))
    fireEvent.click(screen.getByRole('button', { name: 'Larger angle' }))
    expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toBe('90°')
    expect((screen.getByRole('button', { name: 'Larger angle' }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByText('90°: sin θ is 1.0000.')).toBeTruthy()
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: 'Smaller angle' }))
    expect((screen.getByRole('button', { name: 'Smaller angle' }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByText('0°: sin θ is 0.0000.')).toBeTruthy()
  })

  it('names the radius when it is not 1', () => {
    render(<UnitCircle params={{ stepDegrees: 3.75, radius: 3438, angle: 3.75 }} mode="interactive" />)
    expect(screen.getByText('3°45′: R sin θ is 225.')).toBeTruthy()
  })

  it('draws a still figure with no controls', () => {
    render(<UnitCircle params={{ showTable: true, angle: 60 }} mode="figure" />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.queryAllByRole('slider')).toHaveLength(0)
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      'A circle with the angle θ = 60° at its centre. The half-chord, sin θ, is half of the chord under the angle 2θ; it is 0.8660.',
    )
  })

  it('calls the half-chord half of the chord under 2θ, never the chord under θ', () => {
    render(<UnitCircle params={{ stepDegrees: 3.75, radius: 3438, angle: 30 }} mode="interactive" />)
    const label = screen.getByRole('img').getAttribute('aria-label') ?? ''
    expect(label).toBe(
      'A circle with the angle θ = 30° at its centre. The half-chord, R sin θ, is half of the chord under the angle 2θ; it is 1719 for a radius of 3438.',
    )
    expect(label).not.toMatch(/half-chord under/)
  })
})
