/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // Agent worktrees live under .claude/worktrees: don't run their tests from this checkout.
    exclude: [...configDefaults.exclude, '.claude/**'],
    environment: 'jsdom',
  },
})
