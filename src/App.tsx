import { MotionConfig, useReducedMotion } from 'framer-motion'
import { lazy, Suspense, useEffect, useState, type PointerEvent } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Footer, Header } from './components/layout/SiteChrome'
import Home from './pages/Home'
import { Spinner } from './components/common/Feedback'
import type { Assessment } from './types/assessment'

const Results = lazy(() => import('./pages/Results'))

function moveSpotlight(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return
  const surface = event.target.closest<HTMLElement>('.spotlight-surface')
  if (!surface || !event.currentTarget.contains(surface)) return

  const { left, top } = surface.getBoundingClientRect()
  surface.style.setProperty('--spot-x', `${Math.round(event.clientX - left)}px`)
  surface.style.setProperty('--spot-y', `${Math.round(event.clientY - top)}px`)
}

export default function App() {
  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const reduceMotion = useReducedMotion()
  const { pathname, hash, key } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    document.title = pathname === '/results'
      ? 'Assessment Results — MindGauge AI'
      : 'MindGauge AI — Mental Wellness Assessment'
    const frame = requestAnimationFrame(() => {
      const anchor = hash ? document.getElementById(hash.slice(1)) : null
      if (anchor) {
        anchor.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
        anchor.focus({ preventScroll: true })
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' })
        if (key !== 'default' && pathname !== '/results') document.getElementById('page-title')?.focus({ preventScroll: true })
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash, key])

  function startNewAssessment() {
    setAssessment(null)
    navigate('/#assessment')
  }

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <main id="main-content" tabIndex={-1} onPointerMove={reduceMotion ? undefined : moveSpotlight}>
        <Suspense fallback={<div className="container route-loading" role="status"><Spinner /> Opening results…</div>}>
          <Routes>
            <Route path="/results" element={<Results assessment={assessment} onStartNew={startNewAssessment} />} />
            <Route path="*" element={<Home onComplete={(result) => {
              setAssessment(result)
              navigate('/results')
            }} />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </MotionConfig>
  )
}
