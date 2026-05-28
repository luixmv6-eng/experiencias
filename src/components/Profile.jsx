import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Check, ArrowRight, Layers, Grid } from 'lucide-react'
import { useProfile } from '../hooks/useProfile'
import { PROFILE_LIST, applyColorFilter } from '../utils/colorFilters'

function SimBar({ profileId }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    canvas.width = 120; canvas.height = 22
    const grad = ctx.createLinearGradient(0,0,120,0)
    grad.addColorStop(0,'#FF2222'); grad.addColorStop(0.2,'#FF8800')
    grad.addColorStop(0.4,'#FFFF00'); grad.addColorStop(0.6,'#00DD44')
    grad.addColorStop(0.8,'#2255FF'); grad.addColorStop(1,'#AA00FF')
    ctx.fillStyle = grad; ctx.fillRect(0,0,120,22)
    const d = ctx.getImageData(0,0,120,22)
    applyColorFilter(d, profileId)
    ctx.putImageData(d,0,0)
  }, [profileId])
  return (
    <canvas ref={ref} className="absolute bottom-0 left-0 right-0" style={{ width:'100%', height:22 }} />
  )
}

export default function Profile({ onContinue }) {
  const { profile, setProfile } = useProfile()

  return (
    <div className="min-h-screen pt-24 pb-16 px-6">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-5">
            <div className="flex items-center gap-1.5">
              <div
                className="flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold text-black"
                style={{ background: '#00C896' }}
              >1</div>
              <span className="text-xs text-white/60 font-medium">Perfil</span>
            </div>
            <div className="w-8 h-px" style={{ background: 'rgba(255,255,255,0.15)' }} />
            <div className="flex items-center gap-1.5">
              <div
                className="flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold"
                style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.35)' }}
              >2</div>
              <span className="text-xs text-white/30">Galería</span>
            </div>
          </div>
          <h2 className="font-display text-3xl font-700 text-white mb-2">Selecciona tu perfil visual</h2>
          <p className="text-white/40 text-sm mb-8 max-w-lg leading-relaxed">
            Esta selección adapta automáticamente los colores de toda la plataforma y aplica los filtros precisos sobre cada ilustración anatómica.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {PROFILE_LIST.map((p, i) => {
            const selected = profile === p.id
            return (
              <motion.button
                key={p.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 + 0.2, duration: 0.5, ease: [0.16,1,0.3,1] }}
                onClick={() => setProfile(p.id)}
                className="relative text-left rounded-2xl p-5 transition-all duration-300"
                style={{
                  background: selected
                    ? `rgba(${p.accentRgb},0.08)`
                    : 'rgba(255,255,255,0.03)',
                  border: selected
                    ? `1.5px solid rgba(${p.accentRgb},0.5)`
                    : '1.5px solid rgba(255,255,255,0.07)',
                  boxShadow: selected
                    ? `0 0 30px rgba(${p.accentRgb},0.12)`
                    : 'none',
                }}
              >
                {selected && (
                  <motion.div
                    layoutId="profile-check"
                    className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: p.accent }}
                  >
                    <Check size={11} className="text-black" strokeWidth={3} />
                  </motion.div>
                )}

                {/* Color dot */}
                <div
                  className="w-10 h-10 rounded-xl mb-4 flex items-center justify-center"
                  style={{ background: `rgba(${p.accentRgb},0.15)` }}
                >
                  <div className="w-4 h-4 rounded-full" style={{ background: p.accent }} />
                </div>

                <h3 className="font-display text-base font-600 text-white mb-1">{p.label}</h3>
                <p className="text-xs text-white/40 leading-relaxed mb-4">{p.description}</p>

                {/* Spectrum preview */}
                <div className="space-y-1">
                  <p className="text-[10px] text-white/25 uppercase tracking-wider">Espectro simulado</p>
                  <div className="relative rounded-md overflow-hidden" style={{ height: 40 }}>
                    <div className="absolute top-0 left-0 right-0 h-1/2 flex">
                      {['#FF2222','#FF8800','#FFFF00','#00DD44','#2255FF','#AA00FF'].map(c => (
                        <div key={c} className="flex-1" style={{ background: c }} />
                      ))}
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-1/2">
                      <SimBar profileId={p.id} />
                    </div>
                    <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/20" />
                    <span className="absolute top-0.5 left-1 text-[8px] text-white/40">original</span>
                    <span className="absolute bottom-0.5 left-1 text-[8px] text-white/40">simulado</span>
                  </div>
                </div>

                <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <span className="text-[10px] text-white/30">Prevalencia hombres: </span>
                  <span className="text-[10px]" style={{ color: p.accent }}>{p.prevalence}</span>
                </div>
              </motion.button>
            )
          })}
        </div>

        {/* Impact info */}
        {profile && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl p-4 mb-6 text-sm text-white/60 leading-relaxed"
            style={{
              background: `rgba(${PROFILE_LIST.find(p=>p.id===profile)?.accentRgb},0.06)`,
              border: `1px solid rgba(${PROFILE_LIST.find(p=>p.id===profile)?.accentRgb},0.2)`,
              borderLeft: `3px solid ${PROFILE_LIST.find(p=>p.id===profile)?.accent}`,
            }}
          >
            <p className="font-medium text-white text-sm mb-1">Impacto en medicina</p>
            {PROFILE_LIST.find(p => p.id === profile)?.impact}
          </motion.div>
        )}

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: profile ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          disabled={!profile}
          onClick={onContinue}
          className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-black transition-all duration-200 hover:scale-105 active:scale-95 disabled:pointer-events-none"
          style={{ background: profile ? PROFILE_LIST.find(p=>p.id===profile)?.accent : '#333' }}
        >
          Ver galería anatómica
          <ArrowRight size={14} />
        </motion.button>
      </div>
    </div>
  )
}
