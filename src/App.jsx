import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ProfileProvider } from './hooks/useProfile'
import Nav from './components/Nav'
import Home from './components/Home'
import Profile from './components/Profile'
import Gallery from './components/Gallery'
import Simulator from './components/Simulator'
import About from './components/About'
import VisionLink from './components/VisionLink'
import Tour from './components/Tour'

const PAGE_VARIANTS = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.2 } },
}

export default function App() {
  const [page, setPage]       = useState('home')
  const [tourOpen, setTourOpen] = useState(false)
  const navigate = (to) => setPage(to)

  // Auto-show tour on first visit
  useEffect(() => {
    if (!localStorage.getItem('medvision-tour-done')) {
      const t = setTimeout(() => setTourOpen(true), 1200)
      return () => clearTimeout(t)
    }
  }, [])

  const closeTour = () => {
    setTourOpen(false)
    localStorage.setItem('medvision-tour-done', '1')
  }

  return (
    <ProfileProvider>
      <div className="noise grid-bg min-h-screen">
        <Nav current={page} onChange={navigate} />
        <AnimatePresence mode="wait">
          <motion.div key={page} variants={PAGE_VARIANTS} initial="initial" animate="animate" exit="exit">
            {page === 'home'      && <Home      onStart={(p) => navigate(p || 'profile')} onTour={() => setTourOpen(true)} />}
            {page === 'profile'   && <Profile   onContinue={() => navigate('gallery')} />}
            {page === 'gallery'   && <Gallery   onNavigate={navigate} />}
            {page === 'simulator' && <Simulator />}
            {page === 'vision'    && <VisionLink />}
            {page === 'about'     && <About     />}
          </motion.div>
        </AnimatePresence>
        <AnimatePresence>
          {tourOpen && (
            <Tour onNavigate={navigate} onClose={closeTour} />
          )}
        </AnimatePresence>
      </div>
    </ProfileProvider>
  )
}
