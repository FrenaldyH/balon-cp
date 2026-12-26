/** Entry point: fonts, styles, then the app. */
import '@fontsource-variable/atkinson-hyperlegible-mono/index.css'
import '@fontsource-variable/atkinson-hyperlegible-next/index.css'
import '@fontsource-variable/bricolage-grotesque/index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import './index.css'
import { keepScroll } from './router.ts'

const root = document.getElementById('root')
if (!root) throw new Error('index.html is missing #root')
keepScroll()
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
