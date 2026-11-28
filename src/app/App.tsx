import { lazy, Suspense, useEffect, useRef } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { Entry } from '../pages/Entry'
import { DemoLogin } from '../features/auth-demo/DemoLogin'

const Experience=lazy(()=>import('../pages/Experience'))
const Portal = lazy(() => import('../pages/Portal').then(({ Portal }) => ({ default: Portal })))

export function App() {
  const location = useLocation()
  const previous = useRef(location.pathname)
  const reduced = useReducedMotion()
  const group = location.pathname.startsWith('/portal/') ? 'portal' : location.pathname.startsWith('/demo') ? 'demo' : location.pathname

  useEffect(() => {
    const previousPath = previous.current
    if (previousPath === location.pathname) return
    previous.current = location.pathname
    if (group === 'demo' && (previousPath === '/demo' || previousPath.startsWith('/demo/'))) return
    const frame = requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' })
      const main = document.getElementById('main-content')
      main?.setAttribute('tabindex', '-1')
      main?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [group, location.pathname])

  return <>
    <a className="skip-link" href="#main-content" onClick={(event) => {
      event.preventDefault()
      const main = document.getElementById('main-content')
      main?.setAttribute('tabindex', '-1')
      main?.focus()
    }}>Skip to content</a>
    <motion.div key={group} className="route-frame" initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : .23 }}>
      <Routes>
        <Route path="/" element={<Entry />} />
        <Route path="/experience" element={<Suspense fallback={<main id="main-content" className="site-wrap">Loading experience…</main>}><Experience/></Suspense>} />
        <Route path="/demo/:role?" element={<DemoLogin />} />
        <Route path="/portal/:role/:section?/:record?" element={<Suspense fallback={<main id="main-content" className="site-wrap">Loading workspace…</main>}><Portal/></Suspense>} />
        <Route path="*" element={<main id="main-content" className="site-wrap not-found"><h1>Page unavailable</h1><p>Return to CrescentCare to choose a demo portal.</p><Link className="button button--primary" to="/">All portals</Link></main>} />
      </Routes>
    </motion.div>
  </>
}
