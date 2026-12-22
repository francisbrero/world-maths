// Dev-only gallery: every registered widget in both modes, at card width.
// Open http://localhost:5173/src/engine/explorables/gallery/ under npm run dev.
// Not part of the build (vite builds only the root index.html).
// ?kind=<kind> shows one widget; ?mode=figure or ?mode=interactive one mode.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/inter'
import '../../../index.css'
import { Gallery } from './Gallery'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Gallery />
  </StrictMode>,
)
