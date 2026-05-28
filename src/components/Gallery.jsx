import { useState, useRef, useEffect, useId } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Columns, Eye, BookOpen, ChevronDown, ChevronUp, Layers, ArrowRight, Box } from 'lucide-react'
import { useProfile } from '../hooks/useProfile'
import { ANATOMY_ITEMS } from '../utils/anatomyDrawer'
import AnatomyCanvas from './AnatomyCanvas'
import AnatomyViewer3D from './AnatomyViewer3D'

const FILTERS = ['Todas', 'arterias', 'venas', 'nervios', 'tendones']

// ─── Educational content: type × profile ──────────────────────────────────────

const EDUCATION = {
  arterias: {
    deuteranopia: {
      challenge: 'El rojo arterial y el azul venoso colapsan al mismo tono gris-pardo. En campo quirúrgico, arteria carótida y vena yugular adyacente son casi indistinguibles por color.',
      strategies: [
        'Observa la pulsatilidad rítmica — las arterias pulsan, las venas no',
        'La pared arterial es más rígida; al comprimir con fórceps rebota',
        'El lumen arterial es más circular en corte transversal (elíptico en venas)',
        'Bajo iluminación oblicua, la adventitia elástica arterial produce reflejo diferente',
      ],
    },
    protanopia: {
      challenge: 'Los rojos intensos aparecen casi negros. La arteria puede confundirse con tejido muscular oscuro o estructuras fibróticas.',
      strategies: [
        'El pulso arterial es el marcador más fiable en campo quirúrgico',
        'La reflexión especular en la pared elástica difiere del músculo liso',
        'Usa Doppler de flujo o ultrasonido intraoperatorio cuando sea posible',
        'La hemostasia revela la arteria por sangrado pulsátil en chorro',
      ],
    },
    tritanopia: {
      challenge: 'El rojo arterial permanece relativamente distinguible. El impacto es menor en estructuras rojas puras, pero los mapas de perfusión codificados azul-amarillo son difíciles de leer.',
      strategies: [
        'La diferenciación arteria/vena sigue siendo viable por color',
        'En interpretación de imágenes funcionales, prioriza las escalas de grises o texto numérico',
        'El contraste arterial/venoso es menos afectado que en los otros tipos',
      ],
    },
  },
  venas: {
    deuteranopia: {
      challenge: 'El azul venoso y el rojo arterial oscurecido se confunden en el mismo tono pardo. La distinción vena cava / aorta en ecografía abdominal es especialmente difícil.',
      strategies: [
        'Las venas son más compresibles y colapsables que las arterias',
        'La pared venosa es más delgada y translúcida bajo iluminación directa',
        'El flujo venoso es continuo/fásico; el arterial es pulsátil',
        'El sangrado venoso es en "sábana" difusa, no en chorro pulsátil',
      ],
    },
    protanopia: {
      challenge: 'El canal azul se preserva mejor que el rojo. La distinción arteria (muy oscura) / vena (azul) puede facilitarse relativamente.',
      strategies: [
        'El azul venoso permanece visible — menor afectación que en deuteranopia',
        'El contraste azul (vena) vs. casi negro (arteria con protanopia) es usable',
        'Confirma siempre por palpación y detección de pulsatilidad',
      ],
    },
    tritanopia: {
      challenge: 'El azul se percibe como amarillo-verdoso. Las venas pierden completamente su coloración azul característica. Los atlas de histología con tinción azul de toluidina son muy difíciles.',
      strategies: [
        'Bajo tritanopia, el "azul" aparece como tono amarillo-verdoso: aprende a reconocerlo',
        'La topografía anatómica predecible es guía fundamental',
        'Solicita atlas en escala de grises o con contraste de luminosidad aumentado',
        'La iluminación con luz de alta temperatura de color (>5500 K) puede ayudar',
      ],
    },
  },
  tendones: {
    deuteranopia: {
      challenge: 'Los tendones presentan coloración crema-ámbar (colágeno tipo I) similar al tejido conectivo laxo y aponeurosis. El contraste entre el peritenón y la grasa peritendinosa puede reducirse bajo deuteranopia, dificultando la delimitación de los bordes del tendón.',
      strategies: [
        'La textura longitudinal fascicular es el marcador primario — los tendones muestran estrías paralelas finas visibles a simple vista',
        'La superficie brillante y barnizada del peritenón difiere del tejido graso opaco bajo iluminación directa',
        'En tensión, el tendón forma un cordón liso y uniforme; la fascia y el tejido conectivo laxo se arrugan o disgregancreen',
        'La localización anatómica predecible entre músculo e inserción ósea orienta la identificación',
      ],
    },
    protanopia: {
      challenge: 'Impacto similar a deuteranopia. La coloración crema/ámbar puede verse ligeramente oscurecida. El mayor reto sigue siendo la distinción del tendón frente a tejidos peritendinosos de tono similar.',
      strategies: [
        'La consistencia firme y el retroceso elástico al liberar la tensión distingue claramente tendón de fascia laxa o grasa',
        'Los haces de colágeno se orientan uniaxialmente en los tendones; la fascia tiene organización multidireccional',
        'En cirugía con microscopio, la birrefringencia del colágeno tipo I bajo luz polarizada destaca el tendón',
        'La ecogenicidad característica en ecografía es independiente del color y muy útil en el diagnóstico',
      ],
    },
    tritanopia: {
      challenge: 'Impacto mínimo. Los tendones tienen coloración crema-ámbar sin componente azul relevante. La tritanopia no altera significativamente su apariencia en atlas anatómicos ni en campo quirúrgico.',
      strategies: [
        'Los tendones son estructuras visualmente bien preservadas bajo tritanopia — menor necesidad de estrategias compensatorias',
        'Presta atención a las bursas y vainas sinoviales adyacentes (estructuras con componente azul) cuyo color aparecerá alterado como amarillo-verdoso',
        'La identificación del límite tendón-hueso sigue siendo fiable por el contraste crema/blanco-grisáceo del periostio',
      ],
    },
  },
  nervios: {
    deuteranopia: {
      challenge: 'El amarillo-dorado nervioso puede confundirse con tejido adiposo o conectivo de color similar bajo el filtro de deuteranopia.',
      strategies: [
        'La textura fascicular (haces paralelos) es el marcador macroscópico más fiable',
        'El epineuro produce reflejo brillante diferente al adiposo bajo luz directa',
        'Los nervios siguen trayectos anatómicos predecibles (canaletas óseas, tabiques)',
        'La consistencia firme y "rebote" al liberar la tensión distingue nervio de adiposo',
      ],
    },
    protanopia: {
      challenge: 'El amarillo nervioso puede aparecer más verdoso o alterado. Posible confusión con tejido conectivo coloreado o músculo pálido.',
      strategies: [
        'La distribución fascicular visible macroscópicamente es el marcador principal',
        'Los nervios se organizan en paquetes longitudinales, diferente al tejido conectivo laxo',
        'En cirugía con neuromonitorización, la respuesta eléctrica es definitoria',
      ],
    },
    tritanopia: {
      challenge: 'Impacto mínimo. El amarillo-dorado de los nervios permanece distinguible al no haber confusión rojo-verde.',
      strategies: [
        'Los nervios amarillos son claramente visibles — menor dependencia de estrategias compensatorias',
        'La diferenciación nervio/vena es la más favorable en tritanopia',
        'Presta especial atención a identificar venas (azul alterado) antes que nervios',
      ],
    },
  },
}

// ─── Focus trap for modal (WCAG 2.1 AA) ──────────────────────────────────────

function useFocusTrap(active) {
  const ref = useRef(null)
  useEffect(() => {
    if (!active || !ref.current) return
    const el = ref.current
    const focusable = el.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    const first = focusable[0]
    const last  = focusable[focusable.length - 1]
    first?.focus()
    const trap = (e) => {
      if (e.key !== 'Tab') return
      if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
        e.preventDefault()
        ;(e.shiftKey ? last : first)?.focus()
      }
    }
    el.addEventListener('keydown', trap)
    return () => el.removeEventListener('keydown', trap)
  }, [active])
  return ref
}

// ─── Compare modal ─────────────────────────────────────────────────────────────

function CompareModal({ item, onClose, textureMode }) {
  const { profile, profileData } = useProfile()
  const titleId  = useId()
  const modalRef = useFocusTrap(true)

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const edu = profile ? EDUCATION[item.type]?.[profile] : null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
      role="presentation"
    >
      <motion.div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 20 }}
        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        className="w-full max-w-2xl rounded-2xl p-6 overflow-y-auto max-h-[90vh]"
        style={{ background: '#0D1520', border: '1px solid rgba(255,255,255,0.1)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 id={titleId} className="font-display text-lg font-600 text-white">
              {item.label}
            </h3>
            <p className="text-xs text-white/40 mt-0.5">{item.region} · {item.type}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all focus:outline-none focus:ring-2 focus:ring-white/40"
            aria-label="Cerrar comparación"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Side-by-side images */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <div
              className="rounded-xl overflow-hidden mb-2"
              style={{ border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <AnatomyCanvas
                drawFn={item.draw}
                profileId={null}
                textureMode={textureMode}
                ariaLabel={`${item.label} — visión estándar sin filtro`}
              />
            </div>
            <p className="text-xs text-white/40 text-center">Visión estándar (original)</p>
          </div>
          <div>
            <div
              className="rounded-xl overflow-hidden mb-2"
              style={{
                border: profileData
                  ? `1px solid rgba(${profileData.accentRgb},0.35)`
                  : '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <AnatomyCanvas
                drawFn={item.draw}
                profileId={profile}
                textureMode={textureMode}
                ariaLabel={`${item.label} — simulación ${profileData?.label ?? 'sin filtro'}`}
              />
            </div>
            <p className="text-xs text-center" style={{ color: profileData?.accent || 'rgba(255,255,255,0.4)' }}>
              {profileData ? profileData.label : 'Sin filtro seleccionado'}
            </p>
          </div>
        </div>

        {/* Clinical note */}
        <div
          className="p-3 rounded-lg text-xs text-white/50 leading-relaxed mb-3"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
        >
          <span className="font-medium text-white/70">Nota clínica: </span>
          {item.clinicalNote}
        </div>

        {/* Educational panel (only when profile is active) */}
        {edu && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl p-4"
            style={{
              background: `rgba(${profileData.accentRgb},0.06)`,
              border: `1px solid rgba(${profileData.accentRgb},0.2)`,
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <BookOpen size={13} style={{ color: profileData.accent }} aria-hidden="true" />
              <span className="text-xs font-medium" style={{ color: profileData.accent }}>
                Guía para {profileData.label}
              </span>
            </div>
            <p className="text-xs text-white/50 leading-relaxed mb-3">
              <span className="font-medium text-white/70">Dificultad: </span>
              {edu.challenge}
            </p>
            <p className="text-xs font-medium text-white/60 mb-2">Estrategias compensatorias:</p>
            <ul className="space-y-1" role="list">
              {edu.strategies.map((s, i) => (
                <li key={i} className="flex gap-2 text-xs text-white/45 leading-relaxed">
                  <span
                    className="shrink-0 mt-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold"
                    style={{ background: `rgba(${profileData.accentRgb},0.15)`, color: profileData.accent }}
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  )
}

// ─── Educational panel (inline, below each card) ──────────────────────────────

function EduPanel({ item, profile, profileData, expanded, onToggle }) {
  const panelId = useId()
  const edu = EDUCATION[item.type]?.[profile]
  if (!edu) return null

  return (
    <div className="border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-3 py-2 text-xs transition-all focus:outline-none focus:ring-2 focus:ring-inset"
        style={{
          color: expanded ? profileData.accent : 'rgba(255,255,255,0.35)',
          '--tw-ring-color': profileData.accent,
        }}
        aria-expanded={expanded}
        aria-controls={panelId}
        aria-label={`${expanded ? 'Ocultar' : 'Mostrar'} guía educativa para ${item.label}`}
      >
        <span className="flex items-center gap-1.5">
          <BookOpen size={11} aria-hidden="true" />
          Guía {profileData.short}
        </span>
        {expanded
          ? <ChevronUp size={12} aria-hidden="true" />
          : <ChevronDown size={12} aria-hidden="true" />}
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={panelId}
            role="region"
            aria-label={`Guía educativa ${profileData.label} para ${item.label}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            <div className="px-3 pb-3 pt-1">
              <p className="text-[11px] text-white/45 leading-relaxed mb-2">
                <span className="font-medium text-white/60">Dificultad: </span>
                {edu.challenge}
              </p>
              <p className="text-[11px] font-medium text-white/50 mb-1.5">Estrategias:</p>
              <ul className="space-y-1" role="list">
                {edu.strategies.map((s, i) => (
                  <li key={i} className="flex gap-1.5 text-[11px] text-white/40 leading-relaxed">
                    <span
                      className="shrink-0 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold mt-0.5"
                      style={{ background: `rgba(${profileData.accentRgb},0.15)`, color: profileData.accent }}
                      aria-hidden="true"
                    >
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Gallery card ─────────────────────────────────────────────────────────────

function GalleryCard({ item, profile, profileData, onCompare, onView3D, index, textureMode }) {
  const [eduOpen, setEduOpen] = useState(false)
  const showEdu = profile && profileData

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onCompare(item)
    }
  }

  const typeColor = item.type === 'arterias' ? '#FF6677'
    : item.type === 'venas' ? '#6688FF'
    : item.type === 'nervios' ? '#FFDD44'
    : '#E0B850'
  const typeBg = item.type === 'arterias' ? 'rgba(238,34,51,0.1)'
    : item.type === 'venas' ? 'rgba(34,85,221,0.1)'
    : item.type === 'nervios' ? 'rgba(204,170,0,0.1)'
    : 'rgba(200,155,40,0.1)'
  const typeBorder = item.type === 'arterias' ? 'rgba(238,34,51,0.2)'
    : item.type === 'venas' ? 'rgba(34,85,221,0.2)'
    : item.type === 'nervios' ? 'rgba(204,170,0,0.2)'
    : 'rgba(200,155,40,0.2)'

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="rounded-xl overflow-hidden"
      style={{ border: '1px solid rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.02)' }}
      aria-label={`${item.label}, ${item.region}`}
    >
      {/* Clickable canvas area */}
      <div
        role="button"
        tabIndex={0}
        className="group relative overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset"
        style={{ '--tw-ring-color': profileData?.accent ?? '#00C896' }}
        onClick={() => onCompare(item)}
        onKeyDown={handleKeyDown}
        aria-label={`Abrir comparación de ${item.label}`}
      >
        <AnatomyCanvas
          drawFn={item.draw}
          profileId={profile}
          textureMode={textureMode}
          ariaLabel={`Ilustración de ${item.label} con ${profile ? profileData?.label + ' aplicado' : 'visión estándar'}`}
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-200 flex items-center justify-center">
          <div
            className="opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
            style={{ background: 'rgba(0,0,0,0.7)', color: 'white', backdropFilter: 'blur(4px)' }}
          >
            <Columns size={11} aria-hidden="true" /> Comparar
          </div>
        </div>
      </div>

      {/* Info row */}
      <div className="px-3 pt-3 pb-2">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{item.label}</p>
            <p className="text-xs text-white/35 mt-0.5">{item.region}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className="text-[10px] px-2 py-0.5 rounded capitalize"
              style={{ background: typeBg, color: typeColor, border: `1px solid ${typeBorder}` }}
              aria-label={`Tipo: ${item.type}`}
            >
              {item.type}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); onView3D(item) }}
              className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-white/50 hover:text-white transition-all focus:outline-none focus:ring-2"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                '--tw-ring-color': profileData?.accent ?? '#00C896',
              }}
              title="Ver en 3D"
              aria-label={`Ver ${item.label} en 3D`}
            >
              <Box size={10} aria-hidden="true" /> 3D
            </button>
          </div>
        </div>
      </div>

      {/* Educational panel toggle */}
      {showEdu && (
        <EduPanel
          item={item}
          profile={profile}
          profileData={profileData}
          expanded={eduOpen}
          onToggle={() => setEduOpen(o => !o)}
        />
      )}
    </motion.article>
  )
}

// ─── Main Gallery ─────────────────────────────────────────────────────────────

export default function Gallery({ onNavigate }) {
  const { profile, profileData } = useProfile()
  const [activeFilter, setActiveFilter] = useState('Todas')
  const [compareItem, setCompareItem]   = useState(null)
  const [view3DItem,  setView3DItem]    = useState(null)
  const [textureMode, setTextureMode]   = useState(false)
  const headingId = useId()

  const filtered = activeFilter === 'Todas'
    ? ANATOMY_ITEMS
    : ANATOMY_ITEMS.filter(a => a.type === activeFilter)

  return (
    <main className="min-h-screen pt-24 pb-16 px-6" aria-labelledby={headingId}>
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="text-xs font-medium tracking-widest uppercase text-white/30 mb-2" aria-hidden="true">
            Galería anatómica
          </p>
          <h2 id={headingId} className="font-display text-3xl font-700 text-white mb-2">
            Ilustraciones filtradas
          </h2>
          <p className="text-white/40 text-sm max-w-lg">
            <span className="text-white/60 font-medium">{filtered.length}</span> de{' '}
            <span className="text-white/60 font-medium">{ANATOMY_ITEMS.length}</span> estructuras —{' '}
            Haz clic en cualquier ilustración para el modo comparación lado a lado.
            {profile && ' Los paneles educativos bajo cada imagen ofrecen estrategias compensatorias para tu perfil.'}
          </p>
        </motion.div>

        {/* Profile alert */}
        {profileData ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            aria-live="polite"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm mb-6"
            style={{
              background: `rgba(${profileData.accentRgb},0.08)`,
              border: `1px solid rgba(${profileData.accentRgb},0.25)`,
              borderLeft: `3px solid ${profileData.accent}`,
            }}
          >
            <Eye size={14} style={{ color: profileData.accent }} aria-hidden="true" />
            <span className="text-white/60">
              Filtro activo:{' '}
              <span className="font-medium" style={{ color: profileData.accent }}>
                {profileData.label}
              </span>
              {' '}— Ilustraciones adaptadas y paneles educativos activos.
            </span>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm mb-6"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <span className="text-white/40">Sin perfil activo — ilustraciones en colores originales.</span>
            {onNavigate && (
              <button
                onClick={() => onNavigate('profile')}
                className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105 text-black"
                style={{ background: '#00C896' }}
              >
                Seleccionar perfil <ArrowRight size={11} />
              </button>
            )}
          </motion.div>
        )}

        {/* Type filters + texture toggle */}
        <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
          <nav aria-label="Filtrar por tipo de estructura" className="flex items-center gap-2 flex-wrap">
            {FILTERS.map(f => {
              const active = activeFilter === f
              return (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  aria-pressed={active}
                  className="px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-transparent"
                  style={{
                    background: active ? (profileData?.accent || '#00C896') : 'rgba(255,255,255,0.05)',
                    color: active ? '#000' : 'rgba(255,255,255,0.5)',
                    border: active ? 'none' : '1px solid rgba(255,255,255,0.08)',
                    '--tw-ring-color': profileData?.accent ?? '#00C896',
                  }}
                >
                  {f}
                </button>
              )
            })}
          </nav>

          <button
            onClick={() => setTextureMode(m => !m)}
            aria-pressed={textureMode}
            title="Superponer patrones de textura para distinguir estructuras sin depender del color"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 focus:outline-none focus:ring-2"
            style={{
              background: textureMode ? (profileData?.accent || '#00C896') : 'rgba(255,255,255,0.05)',
              color: textureMode ? '#000' : 'rgba(255,255,255,0.5)',
              border: textureMode ? 'none' : '1px solid rgba(255,255,255,0.08)',
              '--tw-ring-color': profileData?.accent ?? '#00C896',
            }}
          >
            <Layers size={11} aria-hidden="true" />
            Modo Texturas
          </button>
        </div>

        {/* Texture legend */}
        <AnimatePresence>
          {textureMode && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              role="note"
              aria-label="Leyenda de patrones de textura"
              className="flex flex-wrap items-center gap-4 px-4 py-2.5 rounded-lg text-xs mb-4"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
            >
              <span className="text-white/35 font-medium">Leyenda:</span>
              <span className="flex items-center gap-1.5 text-white/55">
                <span style={{ fontFamily: 'monospace', letterSpacing: 1, color: '#FF6677' }}>////</span>
                Arterias
              </span>
              <span className="flex items-center gap-1.5 text-white/55">
                <span style={{ fontFamily: 'monospace', letterSpacing: 3, color: '#6688FF' }}>···</span>
                Venas
              </span>
              <span className="flex items-center gap-1.5 text-white/55">
                <span style={{ fontFamily: 'monospace', letterSpacing: 1, color: '#FFDD44' }}>— —</span>
                Nervios
              </span>
              <span className="flex items-center gap-1.5 text-white/55">
                <span style={{ fontFamily: 'monospace', letterSpacing: 1, color: '#E0B850', fontSize: 10 }}>◇ ◇</span>
                Tendones
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cards grid */}
        <section
          aria-label={`Ilustraciones — ${activeFilter}`}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filtered.map((item, i) => (
            <GalleryCard
              key={item.id}
              item={item}
              profile={profile}
              profileData={profileData}
              onCompare={setCompareItem}
              onView3D={setView3DItem}
              index={i}
              textureMode={textureMode}
            />
          ))}
        </section>

        {/* Next section CTA */}
        {onNavigate && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4"
            style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div>
              <p className="text-sm font-medium text-white/70 mb-0.5">¿Quieres simular tu propia imagen?</p>
              <p className="text-xs text-white/35">Sube cualquier imagen médica y observa cómo la percibe cada tipo de daltonismo.</p>
            </div>
            <button
              onClick={() => onNavigate('simulator')}
              className="shrink-0 group flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-black transition-all hover:scale-105 active:scale-95"
              style={{ background: profileData?.accent || '#00C896' }}
            >
              Ir al Simulador
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </motion.div>
        )}
      </div>

      {/* Compare modal */}
      <AnimatePresence>
        {compareItem && (
          <CompareModal item={compareItem} onClose={() => setCompareItem(null)} textureMode={textureMode} />
        )}
      </AnimatePresence>

      {/* 3D viewer modal */}
      <AnimatePresence>
        {view3DItem && (
          <AnatomyViewer3D
            item={view3DItem}
            profile={profile}
            profileData={profileData}
            onClose={() => setView3DItem(null)}
          />
        )}
      </AnimatePresence>
    </main>
  )
}
