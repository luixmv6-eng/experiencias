import { motion, AnimatePresence } from 'framer-motion'
import { Eye, Grid, Camera, Info, Layers, Zap } from 'lucide-react'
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

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center gap-6">
        {/* Logo */}
        <button
          onClick={() => onChange('home')}
          className="font-display font-700 text-lg tracking-tight flex items-center gap-2 shrink-0"
        >
          <span className="text-white">Med</span>
          <span className="text-accent">Vision</span>
        </button>

        {/* Links */}
        <div className="flex items-center gap-1 flex-1">
          {LINKS.map(({ id, label, icon: Icon }) => {
            const active = current === id
            return (
              <button
                key={id}
                onClick={() => onChange(id)}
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

        {/* Profile badge */}
        <AnimatePresence>
          {profileData && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85, x: 10 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.85, x: 10 }}
              className="flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium"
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
      </div>
    </nav>
  )
}
