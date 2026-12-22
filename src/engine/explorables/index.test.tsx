import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EXPLORABLE_KINDS, getExplorable, isExplorableKind } from './index'
import { UnitFractions } from './unit-fractions/UnitFractions'

describe('explorables registry', () => {
  it('knows every catalogue kind', () => {
    expect(EXPLORABLE_KINDS).toHaveLength(20)
    expect(isExplorableKind('graph-walk')).toBe(true)
    expect(isExplorableKind('nope')).toBe(false)
  })

  it('registers the unit-fractions widget', () => {
    expect(getExplorable('unit-fractions').component).toBe(UnitFractions)
  })

  it('falls back to a placeholder for a kind with no widget yet', () => {
    const missing = EXPLORABLE_KINDS.find((k) => getExplorable(k).validate({}) === null && getExplorable(k).component.name === 'Placeholder')
    if (!missing) return
    const { component: Widget } = getExplorable(missing)
    render(<Widget params={{}} mode="figure" />)
    expect(screen.getByRole('img', { name: 'Interactive coming soon' })).toBeTruthy()
  })
})
