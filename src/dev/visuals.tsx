// A sheet of every drawn visual, for checking them in a browser: npm run dev,
// then open /visuals.html (/visuals.html?longest for the longest text allowed,
// ?capitals for a line of wide capitals in every style).
// Not part of the game or its build.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/inter'
import '../index.css'
import { VisualsSheet } from './VisualsSheet'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <VisualsSheet />
  </StrictMode>,
)
