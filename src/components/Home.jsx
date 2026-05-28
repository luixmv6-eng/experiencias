import { motion } from 'framer-motion'
import { ArrowRight, Eye, Layers, Zap, Compass, Grid, Camera } from 'lucide-react'

const stagger = {
  container: { animate: { transition: { staggerChildren: 0.1 } } },
  item: {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16,1,0.3,1] } },
  },
}

const FEATURES = [
  { icon: Eye,    title: '3 perfiles de visión',  desc: 'Deuteranopia, protanopia y tritanopia con filtros Machado 2009 científicamente validados.' },
  { icon: Layers, title: '11 ilustraciones',       desc: 'Arterias, venas, nervios y tendones con paneles educativos personalizados por perfil.' },
  { icon: Camera, title: 'Cámara en tiempo real', desc: 'Daltonización frame a frame con requestAnimationFrame, sin datos al servidor.' },
  { icon: Grid,   title: 'Modo comparación',      desc: 'Visión estándar vs. tu perfil lado a lado. Exporta los 4 paneles como PDF.' },
  { icon: Zap,    title: 'Sin servidor',           desc: 'Todo el procesamiento ocurre en tu navegador. Ningún pixel sale de tu dispositivo.' },
  { icon: Compass,'title': 'Tour guiado',          desc: 'Aprende el flujo completo de la plataforma en 5 pasos interactivos.' },
]

export default function Home({ onStart, onTour }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 pt-14">
      {/* Ambient glow */}
      <div
        className="pointer-events-none fixed inset-0 opacity-30"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 40%, rgba(0,200,150,0.12) 0%, transparent 70%)',
        }}
      />

      <motion.div
        className="max-w-3xl w-full text-center"
        variants={stagger.container}
        initial="initial"
        animate="animate"
      >
        {/* Tag */}
        <motion.div variants={stagger.item} className="inline-flex items-center gap-2 mb-8">
          <span
            className="px-3 py-1 rounded-full text-xs font-medium tracking-wide uppercase"
            style={{
              background: 'rgba(0,200,150,0.1)',
              color: '#00C896',
              border: '1px solid rgba(0,200,150,0.25)',
            }}
          >
            Plataforma educativa médica
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={stagger.item}
          className="font-display text-5xl md:text-6xl font-800 leading-tight text-white mb-6"
        >
          Anatomía sin{' '}
          <span
            className="relative inline-block"
            style={{ color: '#00C896' }}
          >
            barreras
            <svg
              className="absolute -bottom-1 left-0 w-full"
              height="3" viewBox="0 0 100 3" preserveAspectRatio="none"
            >
              <path d="M0,2 Q50,0 100,2" stroke="#00C896" strokeWidth="2" fill="none" strokeOpacity="0.5"/>
            </svg>
          </span>{' '}
          de color
        </motion.h1>

        <motion.p
          variants={stagger.item}
          className="text-white/50 text-lg max-w-xl mx-auto mb-10 leading-relaxed"
        >
          Plataforma diseñada para estudiantes de medicina con daltonismo.
          Filtra venas, nervios, arterias y tendones según tu tipo de visión color.
        </motion.p>

        {/* CTA */}
        <motion.div variants={stagger.item} className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16">
          <button
            onClick={() => onStart()}
            className="group flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-medium text-black transition-all duration-200 hover:scale-105 active:scale-95"
            style={{ background: '#00C896' }}
          >
            Seleccionar mi perfil
            <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
          <button
            onClick={() => onStart('gallery')}
            className="flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-medium text-white/60 transition-all duration-200 hover:text-white hover:bg-white/5"
            style={{ border: '1px solid rgba(255,255,255,0.1)' }}
          >
            Ver galería
          </button>
          {onTour && (
            <button
              onClick={onTour}
              className="flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-medium text-white/40 transition-all duration-200 hover:text-white/70 hover:bg-white/5"
              style={{ border: '1px solid rgba(255,255,255,0.07)' }}
              title="Tour guiado de la plataforma"
            >
              <Compass size={14} />
              Tour
            </button>
          )}
        </motion.div>

        {/* Feature cards */}
        <motion.div variants={stagger.item} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="glass rounded-xl p-5 text-left"
              style={{ border: '1px solid rgba(255,255,255,0.07)' }}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
                style={{ background: 'rgba(0,200,150,0.1)' }}
              >
                <Icon size={14} style={{ color: '#00C896' }} />
              </div>
              <p className="text-sm font-medium text-white mb-1">{title}</p>
              <p className="text-xs text-white/40 leading-relaxed">{desc}</p>
            </div>
          ))}
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={stagger.item}
          className="flex items-center justify-center gap-8 mt-12 pt-8"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
        >
          {[['8%','hombres con daltonismo'],['300M','personas en el mundo'],['11','ilustraciones anatómicas'],['0','datos al servidor']].map(([n,l]) => (
            <div key={l} className="text-center">
              <p className="font-display text-2xl font-700 text-white">{n}</p>
              <p className="text-xs text-white/30 mt-0.5">{l}</p>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  )
}
