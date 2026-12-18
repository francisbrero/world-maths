import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the game title', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'World Maths' })).toBeTruthy()
  })

  it('shows the first level geography as a pin', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: 'Alexandria' })).toBeTruthy()
  })
})
