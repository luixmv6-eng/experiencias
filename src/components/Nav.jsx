import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, Grid, Camera, Info, Layers, Zap, Menu, X } from 'lucide-react'
import { useProfile } from '../hooks/useProfile'

const LINKS = [
  { id: 'home',      label: 'Inicio',     icon: Eye },
  { id: 'profile',   label: 'Perfil',     icon: Layers },
  { id: 'gallery',   label: 'Galería',    icon: Grid },
  { id: 'simulator', label: 'Simulador',  icon: Camera },
  { id: 'vision',    label: 'VisionLink', icon: Zap },
  { id: 'about',     label: 'Acerca de',  icon: Info },
]

export default function Nav({ current, onChange }) {
  const { profileData } = useProfile()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navigate = (id) => {
    onChange(id)
    setMobileOpen(false)
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-3">
        {/* Logo */}
        <button
          onClick={() => navigate('home')}
          className="font-display font-700 text-lg tracking-tight flex items-center gap-1.5 shrink-0"
        >
          <span className="text-white">Med</span>
          <span className="text-accent">Vision</span>
        </button>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-1 flex-1">
          {LINKS.map(({ id, label, icon: Icon }) => {
            const active = current === id
            return (
              <button
                key={id}
                onClick={() => navigate(id)}
                className={`
                  relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all duration-200
                  ${active
                    ? 'text-white'
                    : 'text-white/40 hover:text-white/70 hover:bg-white/5'
                  }
                `}
              >
                <Icon size={13} strokeWidth={1.8} />
                <span>{label}</span>
                {active && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-lg bg-white/10 -z-10"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                {active && (
                  <motion.div
                    layoutId="nav-accent"
                    className="absolute bottom-0 left-3 right-3 h-px bg-accent"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            )
          })}
        </div>

        {/* Desktop profile badge */}
        <AnimatePresence>
          {profileData && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85, x: 10 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.85, x: 10 }}
              className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium"
              style={{
                background: `rgba(${profileData.accentRgb},0.15)`,
                color: profileData.accent,
                border: `1px solid rgba(${profileData.accentRgb},0.3)`,
              }}
            >
              <span
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ background: profileData.accent }}
              />
              {profileData.label}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile: badge + hamburger */}
        <div className="flex items-center gap-2 ml-auto md:hidden">
          {profileData && (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium"
              style={{
                background: `rgba(${profileData.accentRgb},0.15)`,
                color: profileData.accent,
                border: `1px solid rgba(${profileData.accentRgb},0.3)`,
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: profileData.accent }} />
              {profileData.short}
            </div>
          )}
          <button
            onClick={() => setMobileOpen(o => !o)}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-white/60 hover:text-white transition-all"
            style={{ background: mobileOpen ? 'rgba(255,255,255,0.08)' : 'transparent' }}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="md:hidden overflow-hidden"
            style={{
              borderTop: '1px solid rgba(255,255,255,0.07)',
              background: 'rgba(5,10,15,0.98)',
              backdropFilter: 'blur(20px)',
            }}
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {LINKS.map(({ id, label, icon: Icon }) => {
                const active = current === id
                return (
                  <button
                    key={id}
                    onClick={() => navigate(id)}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition-all duration-150 text-left w-full"
                    style={{
                      background: active ? 'rgba(255,255,255,0.07)' : 'transparent',
                      color: active ? '#fff' : 'rgba(255,255,255,0.45)',
                      borderLeft: active
                        ? `2px solid ${profileData?.accent ?? '#00C896'}`
                        : '2px solid transparent',
                    }}
                  >
                    <Icon size={16} strokeWidth={1.8} />
                    <span>{label}</span>
                    {active && (
                      <span
                        className="ml-auto text-[10px] px-2 py-0.5 rounded-full font-medium"
                        style={{
                          background: `rgba(${profileData?.accentRgb ?? '0,200,150'},0.15)`,
                          color: profileData?.accent ?? '#00C896',
                        }}
                      >
                        activo
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
