import { useState, useRef, useCallback, useEffect, useId } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, X, Download, Eye, Wand2, FileDown, Loader } from 'lucide-react'
import { applyColorFilter, detectColorProfile, invertColorFilter, PROFILE_LIST, PROFILES } from '../utils/colorFilters'

// ─── Simulate mode — card ──────────────────────────────────────────────────────

const SIM_PROFILES = [
  { id: null, label: 'Original', sub: 'Sin filtro', color: '#888' },
  ...PROFILE_LIST.map(p => ({ id: p.id, label: p.label, sub: p.short, color: p.accent })),
]

function SimCard({ src, profileId, label, sub, color }) {
  const ref     = useRef(null)
  const canvasId = useId()

  const render = useCallback(() => {
    const canvas = ref.current
    if (!canvas || !src) return
    const img = new Image()
    img.onload = () => {
      const maxW  = 400
      const scale = Math.min(1, maxW / img.width)
      canvas.width  = Math.round(img.width  * scale)
      canvas.height = Math.round(img.height * scale)
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      if (profileId) {
        const d = ctx.getImageData(0, 0, canvas.width, canvas.height)
        applyColorFilter(d, profileId)
        ctx.putImageData(d, 0, 0)
      }
    }
    img.src = src
  }, [src, profileId])

  const handleRef = useCallback((node) => {
    ref.current = node
    if (node && src) render()
  }, [src, render])

  const handleDownload = () => {
    const canvas = ref.current
    if (!canvas) return
    const a = document.createElement('a')
    a.download = `medvision-${profileId || 'original'}.png`
    a.href = canvas.toDataURL()
    a.click()
  }

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: `1px solid ${color}33`, background: 'rgba(255,255,255,0.02)' }}
    >
      <div className="relative">
        <canvas
          ref={handleRef}
          id={canvasId}
          role="img"
          aria-label={`Imagen con filtro ${label}`}
          className="w-full block"
          style={{ maxHeight: 280, objectFit: 'contain' }}
        />
        <button
          onClick={handleDownload}
          className="absolute top-2 right-2 w-7 h-7 rounded-lg flex items-center justify-center text-white/60 hover:text-white transition-all focus:outline-none focus:ring-2 focus:ring-white/40"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          aria-label={`Descargar imagen ${label}`}
        >
          <Download size={12} aria-hidden="true" />
        </button>
      </div>
      <div className="px-3 py-2 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium" style={{ color }}>{label}</p>
          <p className="text-[10px] text-white/30">{sub}</p>
        </div>
        <div className="w-2 h-2 rounded-full" aria-hidden="true" style={{ background: color }} />
      </div>
    </div>
  )
}

// ─── Decode mode — canvas with optional inverse ────────────────────────────────

function DecodeCanvas({ src, profileId, inverse, label, sub, color }) {
  const ref = useRef(null)

  const render = useCallback(() => {
    const canvas = ref.current
    if (!canvas || !src) return
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, 500 / img.width)
      canvas.width  = Math.round(img.width  * scale)
      canvas.height = Math.round(img.height * scale)
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      if (inverse && profileId) {
        const d = ctx.getImageData(0, 0, canvas.width, canvas.height)
        invertColorFilter(d, profileId)
        ctx.putImageData(d, 0, 0)
      }
    }
    img.src = src
  }, [src, profileId, inverse])

  const handleRef = useCallback((node) => {
    ref.current = node
    if (node && src) render()
  }, [src, render])

  useEffect(() => { render() }, [render])

  const handleDownload = () => {
    const canvas = ref.current
    if (!canvas) return
    const a = document.createElement('a')
    a.download = `medvision-${inverse ? 'restaurada' : 'daltonico'}.png`
    a.href = canvas.toDataURL()
    a.click()
  }

  return (
    <div
      className="rounded-xl overflow-hidden flex-1"
      style={{ border: `1px solid ${color}44`, background: 'rgba(255,255,255,0.02)' }}
    >
      <div className="relative">
        <canvas
          ref={handleRef}
          role="img"
          aria-label={inverse ? 'Imagen restaurada a visión normal' : `Imagen con simulación ${profileId}`}
          className="w-full block"
          style={{ maxHeight: 320, objectFit: 'contain' }}
        />
        <button
          onClick={handleDownload}
          className="absolute top-2 right-2 w-7 h-7 rounded-lg flex items-center justify-center text-white/60 hover:text-white transition-all focus:outline-none focus:ring-2 focus:ring-white/40"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          aria-label={`Descargar ${inverse ? 'imagen restaurada' : 'imagen daltónica'}`}
        >
          <Download size={12} aria-hidden="true" />
        </button>
      </div>
      <div className="px-3 py-2.5 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium" style={{ color }}>{label}</p>
          <p className="text-[10px] text-white/30">{sub}</p>
        </div>
        <div className="w-2 h-2 rounded-full" aria-hidden="true" style={{ background: color }} />
      </div>
    </div>
  )
}

const INVERSE_NOTES = {
  tritanopia:   'Inversión exacta — B_orig = 20·B_sim − 19·G en espacio lineal (matemáticamente reversible).',
  deuteranopia: 'Inversión aproximada — los canales R y G colapsan al mismo valor de luminancia. Se restaura el balance cálido/frío, no el detalle cromático completo.',
  protanopia:   'Inversión aproximada — el canal rojo queda muy comprimido. Se recupera temperatura de color; los rojos pueden aparecer más oscuros que en el original.',
}

// ─── Shared upload zone ────────────────────────────────────────────────────────

function UploadZone({ imageSrc, onLoad, onClear, inputId }) {
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef(null)

  const loadFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (e) => onLoad(e.target.result)
    reader.readAsDataURL(file)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="relative rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 mb-8"
      style={{
        border: dragging ? '2px dashed #00C896' : '2px dashed rgba(255,255,255,0.12)',
        background: dragging ? 'rgba(0,200,150,0.05)' : 'rgba(255,255,255,0.02)',
      }}
      role="region"
      aria-label="Zona de carga de imagen"
      onClick={() => fileRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); loadFile(e.dataTransfer.files[0]) }}
    >
      <input
        ref={fileRef}
        id={inputId}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label="Seleccionar imagen"
        onChange={e => loadFile(e.target.files[0])}
      />

      <AnimatePresence mode="wait">
        {imageSrc ? (
          <motion.div key="preview" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }} className="flex flex-col items-center gap-3">
            <img src={imageSrc} alt="Vista previa de la imagen cargada"
              className="max-h-40 rounded-xl object-contain"
              style={{ border: '1px solid rgba(255,255,255,0.1)' }} />
            <div className="flex items-center gap-3">
              <p className="text-sm text-white/50">Imagen cargada — haz clic para cambiarla</p>
              <button
                onClick={e => { e.stopPropagation(); onClear() }}
                className="w-6 h-6 rounded-full flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all focus:outline-none focus:ring-2 focus:ring-white/40"
                aria-label="Eliminar imagen cargada"
              >
                <X size={12} aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
              style={{ background: 'rgba(0,200,150,0.08)', border: '1px solid rgba(0,200,150,0.2)' }}
              aria-hidden="true">
              <Upload size={20} style={{ color: '#00C896' }} />
            </div>
            <p className="text-sm text-white/60 mb-1">Arrastra una imagen o haz clic para seleccionar</p>
            <p className="text-xs text-white/25">JPG, PNG, WEBP — procesamiento 100% local</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── PDF export ────────────────────────────────────────────────────────────────

async function exportPDF(imageSrc) {
  const { jsPDF } = await import('jspdf')

  // Render all 4 canvases off-screen
  const panels = [
    { profileId: null,          label: 'Original — Visión estándar',        note: 'Imagen sin ningún filtro de simulación aplicado.' },
    { profileId: 'deuteranopia', label: 'Deuteranopia',                     note: 'Ausencia de conos M (verde). Confusión rojo-verde. Afecta al 6% de hombres.' },
    { profileId: 'protanopia',  label: 'Protanopia',                        note: 'Ausencia de conos L (rojo). Los rojos aparecen oscuros/negros. Afecta al 1% de hombres.' },
    { profileId: 'tritanopia',  label: 'Tritanopia',                        note: 'Ausencia de conos S (azul). Confusión azul-amarillo. Tipo más raro (0.003%).' },
  ]

  const canvases = await Promise.all(panels.map(({ profileId }) => {
    return new Promise((resolve) => {
      const img = new Image()
      img.onload = () => {
        const maxW  = 600
        const scale = Math.min(1, maxW / img.width)
        const c = document.createElement('canvas')
        c.width  = Math.round(img.width  * scale)
        c.height = Math.round(img.height * scale)
        const ctx = c.getContext('2d', { willReadFrequently: true })
        ctx.drawImage(img, 0, 0, c.width, c.height)
        if (profileId) {
          const d = ctx.getImageData(0, 0, c.width, c.height)
          applyColorFilter(d, profileId)
          ctx.putImageData(d, 0, 0)
        }
        resolve(c.toDataURL('image/jpeg', 0.92))
      }
      img.src = imageSrc
    })
  }))

  // A4 landscape
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const PW = 297; const PH = 210
  const margin = 12
  const cols = 2; const rows = 2
  const cellW = (PW - margin * (cols + 1)) / cols
  const cellH = (PH - margin * (rows + 1) - 30) / rows  // 30 mm for title + footer

  // Title
  doc.setFontSize(16)
  doc.setTextColor(20, 20, 40)
  doc.text('MedVision — Simulación de Daltonismo', margin, margin + 6)
  doc.setFontSize(9)
  doc.setTextColor(100, 100, 120)
  doc.text(
    `Filtros: Machado, Oliveira & Fernandes (2009). Generado: ${new Date().toLocaleDateString('es-ES')}`,
    margin, margin + 12
  )

  const startY = margin + 18

  panels.forEach(({ label, note }, i) => {
    const col = i % cols
    const row = Math.floor(i / cols)
    const x   = margin + col * (cellW + margin)
    const y   = startY + row * (cellH + margin + 12)

    // Image
    doc.addImage(canvases[i], 'JPEG', x, y, cellW, cellH - 14)

    // Label
    const accent = i === 1 ? [0, 200, 150] : i === 2 ? [232, 87, 42] : i === 3 ? [59, 130, 246] : [60, 60, 80]
    doc.setFontSize(10)
    doc.setTextColor(...accent)
    doc.text(label, x, y + cellH - 8)

    // Note
    doc.setFontSize(7.5)
    doc.setTextColor(100, 100, 120)
    const lines = doc.splitTextToSize(note, cellW)
    doc.text(lines, x, y + cellH - 3)
  })

  // Footer
  doc.setFontSize(7)
  doc.setTextColor(160, 160, 180)
  doc.text(
    'MedVision — Plataforma educativa para estudiantes de medicina con daltonismo. medvision.app',
    margin, PH - 5
  )

  doc.save('medvision-simulacion-daltonismo.pdf')
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function Simulator() {
  const [mode,     setMode]     = useState('simulate')
  const [simSrc,   setSimSrc]   = useState(null)
  const [decSrc,   setDecSrc]   = useState(null)
  const [detected, setDetected] = useState(undefined)
  const [exporting, setExporting] = useState(false)
  const headingId  = useId()
  const simInputId = useId()
  const decInputId = useId()

  const switchMode = (m) => {
    setMode(m); setSimSrc(null); setDecSrc(null); setDetected(undefined)
  }

  const handleDecodeLoad = (src) => {
    setDecSrc(src); setDetected(undefined)
    const img = new Image()
    img.onload = () => {
      const scale  = Math.min(1, 500 / img.width)
      const canvas = document.createElement('canvas')
      canvas.width  = Math.round(img.width  * scale)
      canvas.height = Math.round(img.height * scale)
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      setDetected(detectColorProfile(ctx.getImageData(0, 0, canvas.width, canvas.height)))
    }
    img.src = src
  }

  const handleExportPDF = async () => {
    if (!simSrc) return
    setExporting(true)
    try {
      await exportPDF(simSrc)
    } finally {
      setExporting(false)
    }
  }

  const profile = detected ? PROFILES[detected] : null

  return (
    <main className="min-h-screen pt-24 pb-16 px-6" aria-labelledby={headingId}>
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <p className="text-xs font-medium tracking-widest uppercase text-white/30 mb-2" aria-hidden="true">
            Simulador
          </p>
          <h2 id={headingId} className="font-display text-3xl font-700 text-white mb-2">
            Simulador de visión
          </h2>
          <p className="text-white/40 text-sm max-w-lg leading-relaxed">
            Dos herramientas para entender ambos mundos. Todo el procesamiento ocurre en tu navegador — sin enviar datos a ningún servidor.
          </p>
        </motion.div>

        {/* Mode tabs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          role="tablist"
          aria-label="Modos del simulador"
          className="flex gap-1 mb-8 p-1 rounded-xl w-fit"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          {[
            { id: 'simulate', icon: Eye,   label: 'Simular',   desc: 'Imagen normal → visión daltónica' },
            { id: 'decode',   icon: Wand2, label: 'Descifrar', desc: 'Visión daltónica → imagen normal' },
          ].map(({ id, icon: Icon, label, desc }) => {
            const active = mode === id
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                aria-controls={`panel-${id}`}
                id={`tab-${id}`}
                onClick={() => switchMode(id)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all duration-200 text-left focus:outline-none focus:ring-2 focus:ring-inset"
                style={{
                  background: active ? 'rgba(0,200,150,0.12)' : 'transparent',
                  border: active ? '1px solid rgba(0,200,150,0.25)' : '1px solid transparent',
                  color: active ? '#00C896' : 'rgba(255,255,255,0.4)',
                  '--tw-ring-color': '#00C896',
                }}
              >
                <Icon size={14} aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium leading-none">{label}</p>
                  <p className="text-[10px] opacity-60 mt-0.5 hidden sm:block">{desc}</p>
                </div>
              </button>
            )
          })}
        </motion.div>

        <AnimatePresence mode="wait">

          {/* ── SIMULATE tab ───────────────────────────────────────────── */}
          {mode === 'simulate' && (
            <motion.div
              key="simulate"
              id="panel-simulate"
              role="tabpanel"
              aria-labelledby="tab-simulate"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.25 }}
            >
              <UploadZone
                imageSrc={simSrc}
                onLoad={setSimSrc}
                onClear={() => setSimSrc(null)}
                inputId={simInputId}
              />

              <AnimatePresence>
                {simSrc && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    {/* Section header + PDF button */}
                    <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
                      <h3 className="text-sm font-medium text-white/70">
                        Simulación de los 4 tipos de visión
                      </h3>
                      <button
                        onClick={handleExportPDF}
                        disabled={exporting}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{
                          background: 'rgba(0,200,150,0.1)',
                          color: '#00C896',
                          border: '1px solid rgba(0,200,150,0.25)',
                          '--tw-ring-color': '#00C896',
                        }}
                        aria-label={exporting ? 'Generando PDF…' : 'Exportar las 4 simulaciones como PDF'}
                        aria-busy={exporting}
                      >
                        {exporting
                          ? <><Loader size={12} className="animate-spin" aria-hidden="true" /> Generando…</>
                          : <><FileDown size={12} aria-hidden="true" /> Exportar PDF</>}
                      </button>
                    </div>

                    {/* 4-panel grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3" role="list" aria-label="Simulaciones de daltonismo">
                      {SIM_PROFILES.map(p => (
                        <div key={p.id ?? 'original'} role="listitem">
                          <SimCard
                            src={simSrc}
                            profileId={p.id}
                            label={p.label}
                            sub={p.sub}
                            color={p.color}
                          />
                        </div>
                      ))}
                    </div>

                    <div
                      className="mt-6 p-4 rounded-xl text-xs text-white/40 leading-relaxed"
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}
                      role="note"
                    >
                      <span className="font-medium text-white/60">Metodología: </span>
                      Los filtros implementan el modelo de Machado, Oliveira y Fernandes (2009) con matrices LMS
                      precisas en espacio Hunt-Pointer-Estévez (D65) y linealización gamma sRGB (IEC 61966-2-1).
                      El procesamiento usa la Canvas 2D API directamente en el navegador, sin conexión a internet.
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* ── DECODE tab ─────────────────────────────────────────────── */}
          {mode === 'decode' && (
            <motion.div
              key="decode"
              id="panel-decode"
              role="tabpanel"
              aria-labelledby="tab-decode"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
            >
              <div
                className="mb-5 p-4 rounded-xl text-xs text-white/50 leading-relaxed"
                style={{ background: 'rgba(0,200,150,0.04)', border: '1px solid rgba(0,200,150,0.12)' }}
                role="note"
              >
                <span className="font-medium text-white/70">¿Cómo funciona? </span>
                Sube una imagen que haya pasado por una simulación de daltonismo. El sistema analiza la
                distribución estadística de los canales RGB para identificar el patrón y aplica la corrección
                inversa para reconstruir la visión normal.
              </div>

              <UploadZone
                imageSrc={decSrc}
                onLoad={handleDecodeLoad}
                onClear={() => { setDecSrc(null); setDetected(undefined) }}
                inputId={decInputId}
              />

              <AnimatePresence>
                {decSrc && detected !== undefined && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    {/* Detection banner */}
                    {profile ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.05 }}
                        className="mb-6 p-5 rounded-2xl"
                        role="status"
                        aria-live="polite"
                        aria-label={`Detectado: ${profile.label}`}
                        style={{
                          background: `rgba(${profile.accentRgb},0.08)`,
                          border: `1px solid rgba(${profile.accentRgb},0.25)`,
                        }}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-medium tracking-widest uppercase mb-1"
                              style={{ color: `rgba(${profile.accentRgb},0.7)` }}>
                              Tipo detectado
                            </p>
                            <h3 className="text-2xl font-display font-bold text-white mb-1">
                              {profile.label}
                            </h3>
                            <p className="text-sm text-white/50 max-w-md leading-relaxed">
                              {profile.description}
                            </p>
                          </div>
                          <div
                            className="shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center"
                            style={{
                              background: `rgba(${profile.accentRgb},0.15)`,
                              border: `1px solid rgba(${profile.accentRgb},0.3)`,
                            }}
                            aria-hidden="true"
                          >
                            <Wand2 size={20} style={{ color: profile.accent }} />
                          </div>
                        </div>
                        <div className="mt-3">
                          <span
                            className="text-[11px] px-2.5 py-1 rounded-full"
                            style={{ background: `rgba(${profile.accentRgb},0.12)`, color: profile.accent }}
                          >
                            Prevalencia: {profile.prevalence} en hombres
                          </span>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mb-6 p-5 rounded-2xl"
                        role="status"
                        aria-live="polite"
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)' }}
                      >
                        <p className="text-sm font-medium text-white/70 mb-1">No se detectó un patrón de daltonismo</p>
                        <p className="text-xs text-white/40 leading-relaxed">
                          Esta imagen no parece haber sido procesada con una simulación, o el patrón no es
                          reconocible. Para mejores resultados, sube una imagen generada con el modo Simular.
                        </p>
                      </motion.div>
                    )}

                    {/* Side-by-side comparison */}
                    {profile && (
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.12 }}
                      >
                        <p className="text-sm font-medium text-white/60 mb-3">Comparación: ambos mundos</p>
                        <div className="flex flex-col sm:flex-row gap-3 mb-5" role="group" aria-label="Comparación de imágenes">
                          <DecodeCanvas
                            src={decSrc}
                            profileId={detected}
                            inverse={false}
                            label={`Vista con ${profile.label}`}
                            sub="Como lo percibe esta persona"
                            color={profile.accent}
                          />
                          <div className="hidden sm:flex items-center self-center shrink-0" aria-hidden="true">
                            <div className="flex flex-col items-center gap-1 text-white/20">
                              <div className="w-px h-8 bg-white/10" />
                              <Wand2 size={14} />
                              <div className="w-px h-8 bg-white/10" />
                            </div>
                          </div>
                          <DecodeCanvas
                            src={decSrc}
                            profileId={detected}
                            inverse={true}
                            label="Visión normal restaurada"
                            sub="Estimación de la imagen original"
                            color="#ffffff"
                          />
                        </div>

                        <div
                          className="p-4 rounded-xl text-xs text-white/40 leading-relaxed"
                          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}
                          role="note"
                        >
                          <span className="font-medium text-white/60">Calidad de la restauración: </span>
                          {INVERSE_NOTES[detected]}
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </main>
  )
}
