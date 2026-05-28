import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ArrowRight, ArrowLeft, Compass, Layers, Grid, Camera, Zap, Info } from 'lucide-react'

const STEPS = [
  {
    icon: Compass,
    title: 'Bienvenido a MedVision',
    desc: 'Plataforma educativa para estudiantes de medicina con daltonismo. En 5 pasos te mostramos cómo usar cada herramienta.',
    nav: null,
    cta: 'Comenzar',
  },
  {
    icon: Layers,
    title: 'Paso 1 — Tu perfil visual',
    desc: 'Selecciona tu tipo de daltonismo (Deuteranopia, Protanopia o Tritanopia). Esto activa filtros adaptativos en toda la plataforma y desbloquea paneles educativos personalizados en la galería.',
    nav: 'profile',
    cta: 'Ir a Perfil',
  },
  {
    icon: Grid,
    title: 'Paso 2 — Galería anatómica',
    desc: '11 ilustraciones de arterias, venas, nervios y tendones. Haz clic en cualquier imagen para ver la comparación lado a lado entre visión estándar y tu perfil. Activa el "Modo Texturas" para identificar estructuras sin depender del color.',
    nav: 'gallery',
    cta: 'Ver Galería',
  },
  {
    icon: Camera,
    title: 'Paso 3 — Simulador de visión',
    desc: 'Sube cualquier imagen médica o cotidiana y observa cómo la percibe alguien con cada tipo de daltonismo. Exporta los 4 paneles como PDF. El modo "Descifrar" intenta restaurar imágenes ya filtradas.',
    nav: 'simulator',
    cta: 'Ir al Simulador',
  },
  {
    icon: Zap,
    title: 'Paso 4 — Cámara en tiempo real',
    desc: 'VisionLink aplica la corrección de daltonismo a tu cámara en tiempo real. Apunta a objetos con colores que normalmente confundes — frutas, semáforos, cables — y alterna entre original y filtrado.',
    nav: 'vision',
    cta: 'Probar la Cámara',
  },
  {
    icon: Info,
    title: 'Paso 5 — Aprende más',
    desc: 'La sección "Acerca de" explica los 3 tipos de daltonismo, su impacto en histología, cirugía e imagen médica, y las referencias científicas detrás de los filtros (Machado et al., 2009).',
    nav: 'about',
    cta: 'Ver Acerca de',
  },
]

export default function Tour({ onNavigate, onClose }) {
  const [step, setStep] = useState(0)
  const current = STEPS[step]
  const Icon = current.icon
  const total = STEPS.length
  const isLast = step === total - 1

  const handleCta = () => {
    if (current.nav) onNavigate(current.nav)
    if (!isLast) setStep(s => s + 1)
    else onClose()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 48 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 48 }}
      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4"
      role="dialog"
      aria-label="Tour guiado de MedVision"
      aria-live="polite"
    >
      <div
        className="rounded-2xl p-5"
        style={{
          background: 'rgba(8,16,26,0.97)',
          border: '1px solid rgba(0,200,150,0.3)',
          backdropFilter: 'blur(24px)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,200,150,0.08), inset 0 1px 0 rgba(255,255,255,0.04)',
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'rgba(0,200,150,0.12)', border: '1px solid rgba(0,200,150,0.28)' }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                >
                  <Icon size={16} style={{ color: '#00C896' }} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div>
              <p className="text-[10px] text-white/30 uppercase tracking-widest font-medium">
                {step + 1} / {total}
              </p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={step}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.2 }}
                  className="text-sm font-display font-600 text-white leading-tight"
                >
                  {current.title}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-white hover:bg-white/10 transition-all shrink-0 mt-0.5 focus:outline-none focus:ring-2 focus:ring-white/30"
            aria-label="Cerrar tour"
          >
            <X size={14} />
          </button>
        </div>

        {/* Description */}
        <AnimatePresence mode="wait">
          <motion.p
            key={step}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="text-xs text-white/50 leading-relaxed mb-4 pl-12"
          >
            {current.desc}
          </motion.p>
        </AnimatePresence>

        {/* Footer: dots + nav */}
        <div className="flex items-center justify-between pl-12">
          {/* Progress dots */}
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Pasos del tour">
            {STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                role="tab"
                aria-selected={i === step}
                aria-label={`Paso ${i + 1}`}
                className="rounded-full transition-all duration-300 focus:outline-none"
                style={{
                  width: i === step ? 18 : 6,
                  height: 6,
                  background: i === step
                    ? '#00C896'
                    : i < step
                    ? 'rgba(0,200,150,0.35)'
                    : 'rgba(255,255,255,0.12)',
                }}
              />
            ))}
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                onClick={() => setStep(s => s - 1)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-white/40 hover:text-white/70 transition-all focus:outline-none focus:ring-2 focus:ring-white/20"
                style={{ border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <ArrowLeft size={11} /> Anterior
              </button>
            )}
            <button
              onClick={handleCta}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium text-black transition-all hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-offset-transparent"
              style={{ background: '#00C896', '--tw-ring-color': '#00C896' }}
            >
              {isLast ? 'Finalizar' : current.cta}
              <ArrowRight size={11} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
