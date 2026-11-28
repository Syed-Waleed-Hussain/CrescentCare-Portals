import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import '@fontsource-variable/manrope/wght.css'
import '@fontsource-variable/dm-sans/wght.css'
import './design/styles.css'
import './design/workspace.css'
import './design/mycare.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import './design/editorial.css'
import './design/member-editorial.css'
import './design/briefing.css'
import './design/portal-editorial.css'
import './design/guidance.css'
import { App } from './app/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Keep route changes batched with synchronous demo store updates. */}
    <BrowserRouter useTransitions={false}>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>,
)
